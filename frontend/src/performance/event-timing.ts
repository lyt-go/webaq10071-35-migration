/**
 * Event Timing 采集：把每次真实交互（打开登记弹窗）落成一笔可回查的证据。
 *
 * - 首次输入延迟 = processingStart - startTime（旧 FID 口径）
 * - 整次交互响应 = duration，即从输入开始到该次交互处理完成（Event Timing 口径）
 *
 * 证据先按处理器内实测值落盘，再在下一帧后结合浏览器的 event 条目与真实渲染耗时校正，
 * 保证受控负载、CPU 节流等情况下整次交互响应也能被如实记录。
 */
import {
  addEvidence,
  applyProcessingLoad,
  beginSamplingSession,
  currentRound,
  loadEvidenceStore,
  reopenSamplingRound,
  saveEvidenceStore,
  type TimingEvidence,
} from './evidence'

export type InteractionKind = 'pointer' | 'keyboard'

export const EVIDENCE_UPDATED_EVENT = 'load-timeline:evidence-updated'

let lastModality: InteractionKind = 'pointer'
let installed = false
let observer: PerformanceObserver | null = null
let eventTimingSupported = false

type PendingEvidence = {
  evidenceId: string
  eventTime: number
  eventType: string
}

const pending: PendingEvidence[] = []

export function noteModality(kind: InteractionKind): void {
  lastModality = kind
}

export function interactionKindFromEvent(event: Event): InteractionKind {
  const detail = typeof (event as MouseEvent).detail === 'number' ? (event as MouseEvent).detail : 1
  const pointerType = (event as PointerEvent).pointerType
  // 指针点击会先派发 pointerdown/mousedown，键盘激活只有 keydown + click(detail=0)。
  if (detail > 0 || (pointerType && pointerType !== '')) return 'pointer'
  return lastModality
}

function targetLabel(event: Event): string {
  const target = event.target as HTMLElement | null
  if (!target) return '未知'
  const testid = target.getAttribute?.('data-testid')
  if (testid) return `[${testid}]`
  const text = (target.textContent ?? '').trim().slice(0, 24)
  return text || target.tagName?.toLowerCase?.() || '未知'
}

function pageTitle(): string {
  if (typeof document === 'undefined') return ''
  return document.title || ''
}

/**
 * 在打开登记弹窗的处理器中调用：先制造受控处理负载，再以真实事件时间戳结算，
 * 最后落一笔当前轮次的证据。
 */
export function recordModalOpen(
  event: Event,
  page?: { route?: string; label?: string },
): TimingEvidence {
  const started = typeof performance !== 'undefined' ? performance.now() : 0
  const eventTime =
    typeof event.timeStamp === 'number' && event.timeStamp > 0 ? event.timeStamp : started

  // 受控主线程处理负载：落在处理阶段，抬高整次交互响应，但不改变首次输入延迟。
  applyProcessingLoad()

  const ended = typeof performance !== 'undefined' ? performance.now() : eventTime
  const round = currentRound()
  const interaction = interactionKindFromEvent(event)
  const eventType = event.type || (interaction === 'keyboard' ? 'keydown' : 'pointerdown')
  const inputDelay = Math.max(0, Math.round(started - eventTime))
  const duration = Math.max(inputDelay, Math.round(ended - eventTime))
  const processingTime = Math.max(0, Math.round(ended - started))

  const evidence = addEvidence({
    roundId: round.id,
    route: page?.route ?? (typeof location !== 'undefined' ? location.pathname : ''),
    pageTitle: page?.label ?? pageTitle(),
    interaction,
    eventType,
    inputDelay,
    duration,
    processingTime,
    target: targetLabel(event),
    source: 'fallback',
  })

  // 弹窗显示与后续渲染也算在这次交互里，下一帧后再校正一次。
  pending.push({ evidenceId: evidence.id, eventTime, eventType })
  scheduleFinalize()
  return evidence
}

let finalizeScheduled = false

function scheduleFinalize(): void {
  if (finalizeScheduled || typeof window === 'undefined') return
  finalizeScheduled = true
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        finalizeScheduled = false
        finalizePending()
      }, 0)
    })
  })
}

function matchesEntry(entry: PerformanceEventTiming, item: PendingEvidence): boolean {
  if (Math.abs(entry.startTime - item.eventTime) > 80) return false
  const name = entry.name
  if (name === item.eventType) return true
  if (item.eventType === 'click') return name === 'click'
  if (item.eventType === 'keydown' || item.eventType === 'keyup') return name === item.eventType
  return name === 'click' || name === 'pointerup' || name === 'pointerdown' || name === 'keydown'
}

function finalizePending(): void {
  if (typeof performance === 'undefined') return
  const entries = performance.getEntriesByType('event') as PerformanceEventTiming[]
  let changed = false

  for (const item of pending.splice(0)) {
    const entry = [...entries].reverse().find((candidate) => matchesEntry(candidate, item))
    if (entry && Number.isFinite(entry.duration)) {
      const entryDuration = Math.max(
        Math.round(entry.duration),
        Math.round(entry.processingEnd - entry.startTime),
      )
      const patch: Partial<TimingEvidence> = {
        inputDelay: Math.max(0, Math.round(entry.processingStart - entry.startTime)),
        processingTime: Math.max(0, Math.round(entry.processingEnd - entry.processingStart)),
        duration: entryDuration,
        source: 'event-timing',
      }
      changed = applyEvidencePatch(item.evidenceId, patch) || changed
      continue
    }

    // 没有可用的 Event Timing 条目时，用交互后到下一帧的实际耗时作为整次交互响应。
    const elapsed = Math.max(0, Math.round(performance.now() - item.eventTime))
    changed = applyEvidencePatch(item.evidenceId, { duration: elapsed, source: 'fallback' }) || changed
  }

  if (changed && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVIDENCE_UPDATED_EVENT))
  }
}

function applyEvidencePatch(id: string, patch: Partial<TimingEvidence>): boolean {
  const store = loadEvidenceStore()
  const index = store.evidence.findIndex((item) => item.id === id)
  if (index < 0) return false
  const current = store.evidence[index]
  const next: TimingEvidence = {
    ...current,
    ...patch,
    // 浏览器口径的整次交互响应不会小于处理器内实测值。
    duration: Math.max(current.duration, patch.duration ?? 0),
    inputDelay: patch.inputDelay ?? current.inputDelay,
    processingTime: Math.max(current.processingTime, patch.processingTime ?? 0),
  }
  if (
    next.duration === current.duration &&
    next.inputDelay === current.inputDelay &&
    next.processingTime === current.processingTime &&
    next.source === current.source
  ) {
    return false
  }
  const list = [...store.evidence]
  list[index] = next
  saveEvidenceStore({ ...store, evidence: list })
  return true
}

/** 启动 Event Timing 观察器，并记录键盘/指针的最近输入方式。 */
export function initEventTiming(): void {
  if (installed || typeof window === 'undefined') return
  installed = true
  beginSamplingSession()

  window.addEventListener('keydown', () => noteModality('keyboard'), true)
  window.addEventListener('pointerdown', () => noteModality('pointer'), true)
  window.addEventListener('mousedown', () => noteModality('pointer'), true)
  window.addEventListener('touchstart', () => noteModality('pointer'), true)

  // 页面重新可见时视为重新打开同一入口，推进一轮新的连续采样。
  let hidden = false
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      hidden = true
    } else if (hidden) {
      hidden = false
      reopenSamplingRound()
    }
  })

  // 测试/自动化里可用此入口显式模拟「重新打开登记入口」。
  ;(window as unknown as Record<string, unknown>).__eventTimingNewRound = () => {
    const round = reopenSamplingRound()
    window.dispatchEvent(new CustomEvent(EVIDENCE_UPDATED_EVENT))
    return round
  }

  if (typeof PerformanceObserver === 'undefined') return
  try {
    observer = new PerformanceObserver((list) => {
      if (list.getEntries().length > 0 && pending.length > 0) {
        scheduleFinalize()
      }
    })
    // 浏览器支持 Event Timing 时，证据在下一帧由真实 event 条目校正；
    // 不支持时保留处理器内实测值。
    eventTimingSupported = true
    observer.observe({ type: 'event', durationThreshold: 16 } as PerformanceObserverInit)
  } catch {
    observer?.disconnect()
    observer = null
    eventTimingSupported = false
  }
}

export function stopEventTiming(): void {
  observer?.disconnect()
  observer = null
  installed = false
  eventTimingSupported = false
}

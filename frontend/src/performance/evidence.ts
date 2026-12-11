/** Event Timing 采样轮次与证据的本地持久化。 */

export type ReleaseBaseline = 'FID' | 'Event Timing'

export type SamplingRound = {
  id: number
  label: string
  baseline: ReleaseBaseline
  startedAt: string
  endedAt?: string
  loadMs: number
}

export type TimingEvidence = {
  id: string
  roundId: number
  seq: number
  route: string
  pageTitle: string
  interaction: 'pointer' | 'keyboard'
  eventType: string
  /** 首次输入延迟：processingStart - startTime */
  inputDelay: number
  /** 整次交互响应：Event Timing 的 duration（processingEnd - startTime） */
  duration: number
  /** 处理耗时：processingEnd - processingStart */
  processingTime: number
  target: string
  at: string
  source: 'event-timing' | 'fallback'
}

export type EvidenceStore = {
  version: number
  currentRoundId: number
  rounds: SamplingRound[]
  evidence: TimingEvidence[]
}

const STORAGE_KEY = 'load-timeline:event-timing'
const LOAD_KEY = 'load-timeline:event-load-ms'

let cache: EvidenceStore | null = null

function emptyStore(): EvidenceStore {
  const now = new Date().toISOString()
  return {
    version: 1,
    currentRoundId: 1,
    rounds: [{ id: 1, label: '第1轮', baseline: 'FID', startedAt: now, loadMs: 0 }],
    evidence: [],
  }
}

function readStorage(): EvidenceStore {
  const fallback = emptyStore()
  if (typeof window === 'undefined' || !window.localStorage) return fallback
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback))
    return fallback
  }
  try {
    const parsed = JSON.parse(raw) as EvidenceStore
    if (!parsed || !Array.isArray(parsed.rounds) || !Array.isArray(parsed.evidence)) return fallback
    if (parsed.rounds.length === 0) parsed.rounds = fallback.rounds
    if (!parsed.rounds.some((round) => round.id === parsed.currentRoundId)) {
      parsed.currentRoundId = parsed.rounds[parsed.rounds.length - 1].id
    }
    return parsed
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback))
    return fallback
  }
}

export function loadEvidenceStore(): EvidenceStore {
  if (cache === null) cache = readStorage()
  return cache
}

function persist(next: EvidenceStore): EvidenceStore {
  cache = next
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }
  return next
}

export function saveEvidenceStore(next: EvidenceStore): EvidenceStore {
  return persist(next)
}

export function findEvidenceInStore(store: EvidenceStore, id: string): TimingEvidence | undefined {
  const wanted = id.trim().toUpperCase()
  return store.evidence.find((item) => item.id.toUpperCase() === wanted)
}

export function currentRound(): SamplingRound {
  const store = loadEvidenceStore()
  return store.rounds.find((round) => round.id === store.currentRoundId) ?? store.rounds[store.rounds.length - 1]
}

export function listRounds(): SamplingRound[] {
  return [...loadEvidenceStore().rounds]
}

export function startRound(): SamplingRound {
  const store = loadEvidenceStore()
  const now = new Date().toISOString()
  const rounds = store.rounds.map((round) =>
    round.endedAt ? round : { ...round, endedAt: now },
  )
  const id = Math.max(0, ...rounds.map((round) => round.id)) + 1
  const round: SamplingRound = {
    id,
    label: `第${id}轮`,
    baseline: 'Event Timing',
    startedAt: now,
    loadMs: getProcessingLoadMs(),
  }
  persist({ ...store, currentRoundId: id, rounds: [...rounds, round] })
  return round
}

/**
 * 每次整页加载视为新打开一次登记入口；同一文档内（SPA 切换页面）保持同一轮次。
 * 第 1 轮还没有证据时停在原地，避免空白轮次。
 */
export function beginSamplingSession(): SamplingRound {
  const store = loadEvidenceStore()
  if (typeof window === 'undefined' || !window.sessionStorage) return currentRound()
  const token = DOCUMENT_TOKEN
  const previous = window.sessionStorage.getItem(DOC_TOKEN_KEY)
  window.sessionStorage.setItem(DOC_TOKEN_KEY, token)
  if (previous === token) return currentRound()
  // 还没有任何证据时停留在第 1 轮，避免空白轮次。
  if (store.evidence.length === 0) return currentRound()
  const active = store.rounds.find((round) => round.id === store.currentRoundId)
  const activeHasEvidence = active
    ? store.evidence.some((item) => item.roundId === active.id)
    : false
  // 只有上一轮真的采到证据，重新打开入口才算进入新的一轮。
  return activeHasEvidence ? startRound() : currentRound()
}

export function reopenSamplingRound(): SamplingRound {
  return startRound()
}

const DOC_TOKEN_KEY = 'load-timeline:document-token'
const DOCUMENT_TOKEN = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function latestEvidenceForRound(roundId: number): TimingEvidence | undefined {
  const items = loadEvidenceStore().evidence.filter((item) => item.roundId === roundId)
  return items.length ? items[items.length - 1] : undefined
}

export function listEvidenceForRound(roundId: number | 'all'): TimingEvidence[] {
  const items = loadEvidenceStore().evidence
  return roundId === 'all' ? [...items] : items.filter((item) => item.roundId === roundId)
}

export function findEvidence(id: string): TimingEvidence | undefined {
  const wanted = id.trim().toUpperCase()
  return loadEvidenceStore().evidence.find((item) => item.id.toUpperCase() === wanted)
}

export function addEvidence(payload: Omit<TimingEvidence, 'id' | 'seq' | 'at'>): TimingEvidence {
  const store = loadEvidenceStore()
  const roundId = payload.roundId
  const seq = store.evidence.filter((item) => item.roundId === roundId).length + 1
  const id = `EVT-${String(store.evidence.length + 1).padStart(4, '0')}`
  const evidence: TimingEvidence = {
    ...payload,
    id,
    seq,
    at: new Date().toISOString(),
  }
  persist({ ...store, evidence: [...store.evidence, evidence] })
  return evidence
}

// ===== 受控主线程处理负载 =====

export function getProcessingLoadMs(): number {
  if (typeof window !== 'undefined') {
    const override = (window as unknown as Record<string, unknown>).__eventTimingLoadMs
    if (typeof override === 'number' && Number.isFinite(override)) {
      return Math.max(0, Math.min(2000, Math.round(override)))
    }
    try {
      const fromQuery = Number(new URLSearchParams(window.location.search).get('load'))
      if (Number.isFinite(fromQuery) && fromQuery > 0) {
        return Math.max(0, Math.min(2000, Math.round(fromQuery)))
      }
    } catch {
      /* 忽略无效查询串 */
    }
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    const stored = Number(window.localStorage.getItem(LOAD_KEY))
    if (Number.isFinite(stored) && stored > 0) return Math.max(0, Math.min(2000, Math.round(stored)))
  }
  return 0
}

export function setProcessingLoadMs(value: number): void {
  const clamped = Math.max(0, Math.min(2000, Math.round(Number(value) || 0)))
  if (typeof window !== 'undefined') {
    ;(window as unknown as Record<string, unknown>).__eventTimingLoadMs = clamped
    if (window.localStorage) window.localStorage.setItem(LOAD_KEY, String(clamped))
  }
}

/** 在当前事件处理链上制造确定的主线程处理耗时。 */
export function applyProcessingLoad(): void {
  const load = getProcessingLoadMs()
  if (load <= 0 || typeof performance === 'undefined') return
  const started = performance.now()
  while (performance.now() - started < load) {
    // 受控忙等，模拟事件处理阶段的固定主线程负载。
  }
}

export function resetEvidence(): void {
  cache = null
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  cache = readStorage()
}

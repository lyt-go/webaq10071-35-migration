import type { EntryRow } from '@/data/types'
import {
  currentRound,
  findEvidence,
  latestEvidenceForRound,
  type TimingEvidence,
} from '@/performance/evidence'

export const MODULE = 'threshold'
export const ENTITY = '阈值监控'
export const NAME = '阈值监控'
export const OPERATION_TERM = "确认阈值"
export const FIELDS = ["指标名称", "预设阈值", "达标判定", "证据编号", "复核口径", "采样轮次", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["指标名称", "预设阈值"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"确认阈值": "已确认", "提交确认": "待确认", "撤回记录": "已撤回"}

/** 阈值复核依赖的口径。旧记录只有 FID，新发布复核使用 Event Timing。 */
export type ReviewBaseline = 'FID' | 'Event Timing'

export const EVENT_TIMING_METRICS = ['整次交互响应', 'INP', 'Event Timing', 'Event-Timing', 'EventTiming', 'Interaction to Next Paint', '事件计时', '交互响应']
export const FID_METRICS = ['FID', '首次输入延迟']

const SUPPORTED_METRICS = ['FCP', 'LCP', 'FID', 'TTFB', 'TTI', 'CLS', 'TBT', 'SpeedIndex', 'NDP', ...EVENT_TIMING_METRICS]

export function baselineForMetric(metric: string | undefined): ReviewBaseline | null {
  const value = (metric ?? '').trim()
  if (!value) return null
  if (FID_METRICS.some((m) => value.toUpperCase().includes(m.toUpperCase()))) return 'FID'
  if (EVENT_TIMING_METRICS.some((m) => value.toUpperCase().includes(m.toUpperCase()))) return 'Event Timing'
  return null
}

export function defaultThresholdForMetric(metric: string | undefined): number | null {
  const baseline = baselineForMetric(metric)
  if (baseline === 'FID') return 100
  if (baseline === 'Event Timing') return 120
  return null
}

export function metricValueLabel(baseline: ReviewBaseline): string {
  return baseline === 'FID' ? '首次输入延迟' : '整次交互响应'
}

export function isSupportedMetric(metric: string): boolean {
  return SUPPORTED_METRICS.some((m) => metric.toUpperCase().includes(m.toUpperCase()))
}

export function validate(values: Record<string, string>): string[] {
  const errors: string[] = []
  for (const field of REQUIRED_FIELDS) {
    if (!values[field]?.trim()) errors.push(field)
  }
  const metricName = values['指标名称']?.trim()
  if (metricName && !isSupportedMetric(metricName)) {
    errors.push('指标名称不合法(支持:FCP/LCP/FID/整次交互响应(INP)/TTFB/TTI等Web Vitals)')
  }
  const thresholdStr = values['预设阈值']?.trim()
  if (thresholdStr && (isNaN(Number(thresholdStr)) || Number(thresholdStr) <= 0)) {
    errors.push('预设阈值必须为正数')
  }
  const baseline = baselineForMetric(metricName)
  const pass = values['达标判定']?.trim()
  // 有证据的交互口径由系统计算结论；其余指标需手填达标判定。
  if (metricName && isSupportedMetric(metricName) && !baseline && !pass) {
    errors.push('达标判定')
  }
  if (pass && !['达标', '未达标', '通过', '不通过', 'pass', 'fail'].includes(pass)) {
    errors.push('达标判定必须为 达标/未达标')
  }
  return errors
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export interface ReviewEvaluation {
  verdict: '达标' | '未达标'
  value: number
  threshold: number
  baseline: ReviewBaseline
  label: string
}

export function evaluateReview(
  baseline: ReviewBaseline,
  threshold: number,
  evidence: TimingEvidence,
): ReviewEvaluation {
  const value = baseline === 'FID' ? evidence.inputDelay : evidence.duration
  return {
    verdict: value <= threshold ? '达标' : '未达标',
    value,
    threshold,
    baseline,
    label: metricValueLabel(baseline),
  }
}

function normalizeVerdict(value: string): '达标' | '未达标' | '' {
  if (value === '达标' || value === '通过' || value === 'pass') return '达标'
  if (value === '未达标' || value === '不通过' || value === 'fail') return '未达标'
  return ''
}

export interface PrepareResult {
  ok: boolean
  message: string
  values: Record<string, string>
}

/**
 * 登记阈值复核时，把本轮浏览器记录的证据绑定到这条记录上，并用它计算结论。
 * 只有 Event Timing/整次交互响应口径强制要求本轮证据；旧 FID 记录允许保留原样。
 */
export function prepareForCreate(values: Record<string, string>): PrepareResult {
  const prepared: Record<string, string> = { ...values }
  const metric = prepared['指标名称']?.trim() ?? ''
  const baseline = baselineForMetric(metric)

  if (!baseline) {
    prepared['证据编号'] = prepared['证据编号']?.trim() ?? ''
    prepared['复核口径'] = prepared['复核口径']?.trim() ?? ''
    prepared['采样轮次'] = prepared['采样轮次']?.trim() ?? ''
    return { ok: true, message: '', values: prepared }
  }

  const round = currentRound()
  const evidence = latestEvidenceForRound(round.id)
  if (!evidence) {
    if (baseline === 'Event Timing') {
      return {
        ok: false,
        message:
          '缺少整次交互证据：本轮还没有可回查的交互记录，无法按 Event Timing 口径登记复核。请在本轮打开登记弹窗完成一次采样。',
        values: prepared,
      }
    }
    // 旧 FID 口径允许没有绑定证据的存量记录：复核口径照记，证据留空；
    // 确认时会说明这笔只有旧口径、缺少整次交互证据。
    prepared['复核口径'] = baseline
    prepared['采样轮次'] = prepared['采样轮次']?.trim() || '历史'
    return { ok: true, message: '', values: prepared }
  }

  const threshold = Number(prepared['预设阈值'])
  const evaluation = evaluateReview(baseline, threshold, evidence)
  prepared['证据编号'] = evidence.id
  prepared['复核口径'] = baseline
  prepared['采样轮次'] = `第${round.id}轮`
  prepared['达标判定'] = evaluation.verdict
  return { ok: true, message: '', values: prepared }
}

export interface ConfirmResult {
  ok: boolean
  message: string
  values?: EntryRow
}

/**
 * 从原入口确认一笔阈值复核：优先使用该记录登记时绑定的证据，
 * 不会把当前轮次的证据算到旧记录上；证据缺失或跨轮时回执说明原因。
 */
export function confirmReview(row: EntryRow, roundId: number = currentRound().id): ConfirmResult {
  const round = currentRound()
  const roundBaseline = round.baseline
  const metric = String(row['指标名称'] ?? '').trim()
  const baseline = baselineForMetric(metric)
  if (!baseline) {
    return {
      ok: true,
      message:
        `阈值监控已确认阈值，当前状态「已确认」；复核口径「${String(row['复核口径'] ?? '未登记')}」，` +
        `该指标（${metric || '未填写'}）不依赖交互证据，结论保持「${String(row['达标判定'] || '未填写')}」。`,
      values: { ...row },
    }
  }

  if (row.status === '已确认') {
    // 已确认的历史复核保持原结论，迁移后的计算不改写它。
    return {
      ok: true,
      message:
        `阈值监控已是「已确认」，原口径「${String(row['复核口径'] || baseline || '未登记')}」的结论` +
        `「${String(row['达标判定'] || '未填写')}」保留不变；` +
        (String(row['证据编号'] ?? '').trim()
          ? `可回查证据 ${String(row['证据编号'])}。`
          : '该记录无绑定证据，仅支持原口径核对。'),
      values: { ...row },
    }
  }

  const threshold = Number(row['预设阈值'])
  const evidenceId = String(row['证据编号'] ?? '').trim()
  const rowRound = String(row['采样轮次'] ?? '').trim()

  if (!evidenceId) {
    // 旧 FID 量测没有整次交互证据：仍停留在旧口径时可以确认，
    // 一旦当前发布已切到 Event Timing，这笔旧待办就无法直接办完，回执说明原因。
    if (baseline === 'FID' && roundBaseline === 'FID') {
      return {
        ok: true,
        message:
          `阈值监控已确认阈值，当前状态「已确认」；复核口径 FID（旧口径），记录未绑定交互证据` +
          `（采样轮次 ${rowRound || '历史记录'}），结论沿用登记时的「${String(row['达标判定'] || '未填写')}」。` +
          `旧 FID 数据只能支撑旧口径，不能据此取得整次交互（Event Timing）口径的通过。`,
        values: { ...row },
      }
    }
    const baselineNote =
      baseline === 'FID'
        ? `这笔复核按旧 FID 口径登记，只有首次输入延迟，没有整次交互响应证据；当前发布已按 Event Timing（整次交互响应）复核，`
        : `这笔复核按「${baseline}」口径登记，但记录中没有可回查的整次交互证据（采样轮次 ${rowRound || '未登记'}）；`
    return {
      ok: false,
      message:
        `无法直接确认：${baselineNote}` +
        `缺少整次交互证据的记录不能取得新版通过，也不能把第${roundId}轮的结果补记给它。` +
        `请在本轮重新打开登记入口采样后登记一笔 Event Timing 复核；原记录仍保留原口径的结论可查。`,
    }
  }

  const evidence = findEvidence(evidenceId)
  if (!evidence) {
    return {
      ok: false,
      message:
        `无法直接确认：复核口径「${baseline}」，但绑定的证据 ${evidenceId} 已不可回查。` +
        `请在本轮重新采样并登记复核，不能用其它轮次的结论替代。`,
    }
  }

  if (baseline === 'Event Timing' && evidence.roundId !== roundId) {
    return {
      ok: false,
      message:
        `无法直接确认：证据 ${evidenceId} 属于第${evidence.roundId}轮，当前为第${roundId}轮。` +
        `Event Timing 复核必须使用本轮证据，不能把第${evidence.roundId}轮的结果计给第${roundId}轮。`,
    }
  }

  const evaluation = evaluateReview(baseline, threshold, evidence)
  const stored = normalizeVerdict(String(row['达标判定'] ?? ''))
  const changed = stored !== '' && stored !== evaluation.verdict
  const roundText = evidence.roundId === roundId ? `第${roundId}轮` : `第${evidence.roundId}轮（历史记录）`

  return {
    ok: true,
    message:
      `阈值监控已确认阈值，当前状态「已确认」；复核口径 ${baseline}，证据 ${evidence.id}（${roundText}，${evidence.route || '页面未知'}，` +
      `${evidence.interaction === 'keyboard' ? '键盘' : '指针'}操作，记录于 ${evidence.at}）：${evaluation.label} ${evaluation.value}ms，阈值 ${evaluation.threshold}ms，判定「${evaluation.verdict}」。` +
      (changed ? '（按证据重新计算后结论已更新）' : ''),
    values: {
      ...row,
      '证据编号': evidence.id,
      '复核口径': baseline,
      '采样轮次': `第${evidence.roundId}轮`,
      '达标判定': evaluation.verdict,
    },
  }
}

export function domainSnapshot(rows: EntryRow[]) {
  return {
    module: MODULE,
    entity: ENTITY,
    artifact: `${ENTITY}状态记录`,
    count: rows.length,
    abnormal: rows.filter((row) => row.abnormal).length,
    byStatus: Object.fromEntries(
      STATUS_ORDER.map((status) => [status, rows.filter((row) => row.status === status).length]),
    ),
  }
}

export interface ThresholdStats {
  totalMetrics: number
  passCount: number
  failCount: number
  passRate: number
  uniqueMetrics: number
  avgThresholdValue: number
}

export function calculateStats(rows: EntryRow[]): ThresholdStats {
  const passed = rows.filter((row) => {
    const v = String(row['达标判定'] ?? '')
    return v === '达标' || v === '通过' || v === 'pass'
  }).length

  const thresholds = rows
    .map((row) => Number(row['预设阈值']))
    .filter((t) => !isNaN(t) && t > 0)

  return {
    totalMetrics: rows.length,
    passCount: passed,
    failCount: rows.length - passed,
    passRate: rows.length > 0 ? Math.round((passed / rows.length) * 100) : 0,
    uniqueMetrics: new Set(rows.map((row) => String(row['指标名称'] ?? ''))).size,
    avgThresholdValue: thresholds.length > 0 ? Math.round(thresholds.reduce((s, v) => s + v, 0) / thresholds.length) : 0,
  }
}

export function getMetricThresholds(rows: EntryRow[]): { metric: string; threshold: number; passed: number; failed: number }[] {
  const map = new Map<string, { threshold: number; passed: number; failed: number }>()
  for (const row of rows) {
    const metric = String(row['指标名称'] ?? '未知')
    const threshold = Number(row['预设阈值']) || 0
    const isPassed = ['达标', '通过', 'pass'].includes(String(row['达标判定'] ?? '').trim())
    const existing = map.get(metric) ?? { threshold: 0, passed: 0, failed: 0 }
    if (threshold > existing.threshold) existing.threshold = threshold
    if (isPassed) existing.passed++
    else existing.failed++
    map.set(metric, existing)
  }
  return Array.from(map.entries())
    .map(([metric, data]) => ({
      metric,
      threshold: data.threshold,
      passed: data.passed,
      failed: data.failed,
    }))
    .sort((a, b) => b.failed - a.failed)
}

export function detectThresholdViolations(rows: EntryRow[]): { metric: string; threshold: number; reason: string }[] {
  return rows
    .filter((row) => {
      const v = String(row['达标判定'] ?? '')
      return v === '未达标' || v === '不通过' || v === 'fail'
    })
    .map((row) => ({
      metric: String(row['指标名称'] ?? ''),
      threshold: Number(row['预设阈值']) || 0,
      reason: `${String(row['指标名称'] ?? '')}未达到阈值${Number(row['预设阈值']) || 0}`,
    }))
    .sort((a, b) => b.threshold - a.threshold)
}

export function calculateHealthScore(rows: EntryRow[]): number {
  const stats = calculateStats(rows)
  if (stats.totalMetrics === 0) return 100
  return stats.passRate
}

export function webVitalsThresholds(): Record<string, { good: number; poor: number; unit: string }> {
  return {
    LCP: { good: 2500, poor: 4000, unit: 'ms' },
    FID: { good: 100, poor: 300, unit: 'ms' },
    INP: { good: 200, poor: 500, unit: 'ms' },
    '整次交互响应': { good: 200, poor: 500, unit: 'ms' },
    FCP: { good: 1800, poor: 3000, unit: 'ms' },
    TTFB: { good: 800, poor: 1800, unit: 'ms' },
    TTI: { good: 3800, poor: 7300, unit: 'ms' },
    CLS: { good: 0.1, poor: 0.25, unit: 'score' },
    TBT: { good: 200, poor: 600, unit: 'ms' },
  }
}

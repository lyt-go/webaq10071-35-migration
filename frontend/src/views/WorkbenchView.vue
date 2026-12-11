<template>
  <section class="page" :data-module="meta.key">
    <header class="page-head">
      <div>
        <h2>{{ meta.name }}</h2>
        <p class="page-desc">{{ meta.desc }}</p>
      </div>
      <div class="page-actions">
        <button class="btn primary" data-testid="open-create" type="button" @click="openCreate($event)">
          登记{{ meta.entity }}
        </button>
        <button class="btn" data-testid="export" type="button" @click="exportRows">
          导出{{ meta.name }}清单
        </button>
        <button class="btn" type="button" @click="batchConfirm">
          批量提交确认
        </button>
        <button class="btn" type="button" @click="resetCurrentModule">
          重置本模块
        </button>
      </div>
    </header>

    <section v-if="meta.key === 'threshold'" class="sampling-panel" data-testid="sampling-panel">
      <div class="sampling-head">
        <div>
          <strong data-testid="current-round">当前采样轮次：第{{ activeRound.id }}轮</strong>
          <span class="sampling-meta">
            口径基线 {{ activeRound.baseline }} ｜ 本轮交互证据 {{ roundEvidence.length }} 笔 ｜
            主线程处理负载 {{ processingLoad }} ms
          </span>
          <label class="round-picker">
            <span>回查轮次</span>
            <select v-model.number="viewRoundId" data-testid="round-select" @change="reloadEvidence">
              <option v-for="item in rounds" :key="item.id" :value="item.id">
                第{{ item.id }}轮（{{ item.baseline }}）
              </option>
            </select>
          </label>
        </div>
        <div class="page-actions">
          <label class="load-field">
            <span>受控处理负载(ms)</span>
            <input
              v-model.number="processingLoadInput"
              data-testid="processing-load"
              type="number"
              min="0"
              max="2000"
              step="10"
              @change="saveProcessingLoad"
            />
          </label>
          <button class="btn" data-testid="start-round" type="button" @click="reopenEntry">
            重新打开登记入口
          </button>
          <button class="btn" data-testid="refresh-evidence" type="button" @click="reloadEvidence">
            刷新证据
          </button>
        </div>
      </div>
      <p class="sampling-hint">
        每轮只使用本轮证据做阈值复核；打开登记弹窗即记录一笔交互证据，可回查当时的页面与操作方式。
      </p>
      <div class="table-scroll">
        <table class="data-table" data-testid="evidence-table">
          <thead>
            <tr>
              <th>证据编号</th>
              <th>采样轮次</th>
              <th>页面</th>
              <th>操作方式</th>
              <th>事件类型</th>
              <th>首次输入延迟</th>
              <th>整次交互响应</th>
              <th>记录时刻</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in roundEvidence" :key="item.id" :data-testid="`evidence-${item.id}`">
              <td>{{ item.id }}</td>
              <td>第{{ item.roundId }}轮</td>
              <td>
                <RouterLink :to="item.route || `/`" class="evidence-link" :data-testid="`evidence-page-${item.id}`">
                  {{ item.route || '未知' }}{{ item.pageTitle ? `（${item.pageTitle}）` : '' }}
                </RouterLink>
              </td>
              <td>{{ item.interaction === 'keyboard' ? '键盘' : '指针' }}</td>
              <td>{{ item.eventType }}</td>
              <td>{{ item.inputDelay }}ms</td>
              <td>{{ item.duration }}ms</td>
              <td>{{ item.at }}</td>
            </tr>
            <tr v-if="!roundEvidence.length">
              <td colspan="8" class="empty-state">第{{ viewRoundId }}轮还没有交互证据，打开一次登记弹窗即可记录。</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="lastReceipt" class="action-receipt" data-testid="action-receipt" role="status">
      <strong>操作回执：</strong>{{ lastReceipt }}
    </div>

    <div v-if="inspectedEvidence" class="action-receipt evidence-inspect" data-testid="evidence-inspect" role="status">
      <strong>证据回查：</strong>{{ inspectedEvidence.id }} ｜ 第{{ inspectedEvidence.roundId }}轮 ｜ 页面
      <RouterLink :to="inspectedEvidence.route || `/`" class="evidence-link" data-testid="evidence-inspect-page">
        {{ inspectedEvidence.route || '未知' }}
      </RouterLink>
      （{{ inspectedEvidence.pageTitle || '页面未记录' }}）｜
      {{ inspectedEvidence.interaction === 'keyboard' ? '键盘' : '指针' }}操作 ｜ 事件 {{ inspectedEvidence.eventType }} ｜
      首次输入延迟 {{ inspectedEvidence.inputDelay }}ms ｜ 整次交互响应 {{ inspectedEvidence.duration }}ms ｜
      记录于 {{ inspectedEvidence.at }}
    </div>

    <div class="stat-row">
      <article v-for="item in stats" :key="item.label" class="stat-card">
        <span class="stat-label">{{ item.label }}</span>
        <strong class="stat-value">{{ item.value }}</strong>
      </article>
      <article v-if="domainStats" class="stat-card">
        <span class="stat-label">性能等级</span>
        <strong class="stat-value" :class="perfClass">{{ perfLabel }}</strong>
      </article>
    </div>

    <p class="status-legend">
      <span v-for="item in statusSummary" :key="item.status" class="legend-item">
        {{ item.status }}：{{ item.count }}
      </span>
    </p>

    <div v-if="domainStatsText" class="tr-summary" style="padding: 12px 16px; border-radius: 8px; margin-bottom: 12px;">
      <p style="margin: 0; font-size: 13px;">{{ domainStatsText }}</p>
    </div>

    <form class="filter-bar" @submit.prevent="reload">
      <label v-for="field in filterFields" :key="field" class="filter-item">
        <span>{{ field }}</span>
        <input v-model="filters[field]" :data-testid="`filter-${field}`" :placeholder="`按${field}检索`" />
      </label>
      <button class="btn" data-testid="query" type="submit">查询</button>
      <button class="btn ghost" data-testid="reset" type="button" @click="resetFilters">重置条件</button>
    </form>

    <div class="table-scroll"><table class="data-table">
      <thead>
        <tr>
          <th v-for="column in meta.fields" :key="column">{{ column }}</th>
          <th>当前状态</th>
          <th>可执行动作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="String(row.id)" :data-testid="`row-${row.id}`" :data-status="String(row.status)">
          <td v-for="column in meta.fields" :key="column">
            <template v-if="column === '证据编号' && row[column]">
              <button
                class="link evidence-jump"
                type="button"
                :data-testid="`certificate-${row.id}`"
                @click="showEvidence(String(row[column]))"
              >
                {{ row[column] }}
              </button>
            </template>
            <template v-else>{{ row[column] || '—' }}</template>
          </td>
          <td>{{ row.status }}</td>
          <td class="row-actions">
            <button
              v-for="action in meta.actions"
              :key="action"
              class="link"
              type="button"
              :data-testid="`action-${row.id}-${action}`"
              @click="runAction(action, row)"
            >
              {{ action }}
            </button>
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="meta.fields.length + 2" class="empty-state">
            暂无{{ meta.name }}数据，可先登记{{ meta.entity }}
          </td>
        </tr>
      </tbody>
    </table></div>

    <div v-if="showCreate" class="modal-backdrop" data-testid="create-modal">
      <form class="modal" @submit.prevent="submitCreate">
        <h3>登记{{ meta.entity }}</h3>
        <label v-for="field in meta.fields" :key="field" class="create-field">
          <span>{{ field }}</span>
          <input v-model="createValues[field]" :data-testid="`create-${field}`" :required="requiredFields.includes(field)" />
        </label>
        <div class="page-actions">
          <button class="btn" type="button" @click="showCreate = false">取消</button>
          <button class="btn primary" data-testid="submit-create" type="submit" :disabled="creating">
            {{ creating ? '提交中…' : '确认登记' }}
          </button>
        </div>
      </form>
    </div>

    <footer class="page-foot">
      <span>共 {{ total }} 条{{ meta.name }}记录</span>
      <span v-if="!isThreshold" class="evidence-hint" data-testid="round-hint">
        本轮第{{ activeRound.id }}轮 · 交互证据 {{ roundEvidence.length }} 笔（
        <RouterLink to="/threshold" class="evidence-link">到阈值监控回查</RouterLink>）
      </span>
      <span v-if="errorMessage" class="error-text">{{ errorMessage }}</span>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import {
  createEntry,
  downloadEntries,
  listEntries,
  moduleMeta,
  runAction as applyAction,
  batchRunAction,
  resetModule,
} from '@/api/local-service'
import type { EntryRow } from '@/data/types'
import { domainFor } from '@/domain'
import {
  findEvidence,
  getProcessingLoadMs,
  listEvidenceForRound,
  listRounds,
  setProcessingLoadMs,
  currentRound,
  type SamplingRound,
  type TimingEvidence,
} from '@/performance/evidence'
import { EVIDENCE_UPDATED_EVENT, recordModalOpen } from '@/performance/event-timing'

const props = defineProps<{ moduleKey: string }>()
const route = useRoute()
const meta = moduleMeta(props.moduleKey)
const rows = ref<EntryRow[]>([])
const total = ref(0)
const errorMessage = ref('')
const filters = ref<Record<string, string>>({})
const filterFields = meta.fields.slice(0, 3)
const requiredFields = (() => {
  try {
    const domain = domainFor(meta.key) as { REQUIRED_FIELDS?: string[] }
    return Array.isArray(domain.REQUIRED_FIELDS) ? domain.REQUIRED_FIELDS : meta.fields.slice(0, 3)
  } catch {
    return meta.fields.slice(0, 3)
  }
})()
const showCreate = ref(false)
const creating = ref(false)
const createValues = ref<Record<string, string>>({})

const activeRound = ref<SamplingRound>(currentRound())
const rounds = ref<SamplingRound[]>(listRounds())
const viewRoundId = ref<number>(currentRound().id)
const roundEvidence = ref<TimingEvidence[]>([])
const processingLoad = ref(getProcessingLoadMs())
const processingLoadInput = ref(getProcessingLoadMs())
const lastReceipt = ref('')
const inspectedEvidence = ref<TimingEvidence | null>(null)

const isThreshold = meta.key === 'threshold'

function reloadEvidence() {
  rounds.value = listRounds()
  activeRound.value = currentRound()
  const current = activeRound.value.id
  if (!isThreshold) {
    // 非阈值模块只在页脚提示本轮证据数，始终对应当前轮次。
    viewRoundId.value = current
  } else if (!rounds.value.some((round) => round.id === viewRoundId.value)) {
    viewRoundId.value = current
  }
  roundEvidence.value = listEvidenceForRound(viewRoundId.value)
}

function showEvidence(id: string) {
  const found = findEvidence(String(id))
  inspectedEvidence.value = found ?? null
  if (!found) {
    errorMessage.value = `证据 ${id} 已不可回查`
  }
}

function reopenEntry() {
  if (!isThreshold) return
  // 每轮都从新打开的入口开始：视图 key 变化会重建本页，同时推进采样轮次。
  const reopen = (window as unknown as Record<string, unknown>).__eventTimingNewRound
  if (typeof reopen === 'function') {
    ;(reopen as () => unknown)()
  }
  processingLoad.value = getProcessingLoadMs()
  processingLoadInput.value = processingLoad.value
  reloadEvidence()
  lastReceipt.value = `已重新打开登记入口，进入第${activeRound.value.id}轮连续采样；本轮复核只使用本轮证据。`
}
function saveProcessingLoad() {
  setProcessingLoadMs(Number(processingLoadInput.value))
  processingLoad.value = getProcessingLoadMs()
  processingLoadInput.value = processingLoad.value
}

const stats = computed(() => [
  { label: meta.metrics[0], value: total.value },
  { label: meta.metrics[1], value: rows.value.filter((row) => row.status === meta.statuses[1]).length },
  {
    label: meta.metrics[2],
    value: rows.value.filter((row) => row.status === (meta.statuses.includes('已确认') ? '已确认' : meta.statuses[meta.statuses.length - 1])).length,
  },
])

const domainStats = computed(() => {
  try {
    const domain = domainFor(meta.key)
    if (typeof domain.calculateStats === 'function') {
      return domain.calculateStats(rows.value)
    }
    return null
  } catch {
    return null
  }
})

const domainStatsText = computed(() => {
  const ds = domainStats.value
  if (!ds) return ''
  const lines: string[] = []
  for (const [key, value] of Object.entries(ds)) {
    if (typeof value === 'number') {
      const label = key.replace(/([A-Z])/g, ' $1').trim()
        .replace(/^./, (s: string) => s.toUpperCase())
      lines.push(`${label}: ${Math.round(value)}`)
    } else if (typeof value === 'string' && value) {
      lines.push(`${key}: ${value}`)
    }
  }
  return lines.slice(0, 5).join(' ｜ ')
})

const perfLabel = computed(() => {
  const ds = domainStats.value as Record<string, unknown> | null
  if (!ds) return '—'
  try {
    const domain = domainFor(meta.key) as Record<string, unknown>
    if (typeof domain.classifyPerformance === 'function' && ds.avgLoadTime !== undefined) {
      const level = (domain.classifyPerformance as (v: number) => string)(ds.avgLoadTime as number)
      const labels: Record<string, string> = { excellent: '优秀', good: '良好', needs_improvement: '需改进', poor: '差' }
      return labels[level] ?? level
    }
    if (typeof domain.classifyLcpPerformance === 'function' && ds.avgLcpTime !== undefined) {
      return (domain.classifyLcpPerformance as (v: number) => string)(ds.avgLcpTime as number)
    }
    if (typeof domain.classifyFcpPerformance === 'function' && ds.avgFcpTime !== undefined) {
      return (domain.classifyFcpPerformance as (v: number) => string)(ds.avgFcpTime as number)
    }
  } catch { /* noop */ }
  return '—'
})

const perfClass = computed(() => {
  const label = perfLabel.value
  if (label === '优秀' || label === 'good') return 'pass-tag'
  if (label === '良好' || label === 'normal' || label === 'needs_improvement') return 'warn-tag'
  if (label === '差' || label === 'poor') return 'fail-tag'
  return ''
})

const statusSummary = computed(() =>
  meta.statuses.map((status) => ({
    status,
    count: rows.value.filter((row) => String(row.status) === status).length,
  })),
)

function resetFilters() {
  filters.value = {}
  void reload()
}

async function exportRows() {
  errorMessage.value = ''
  try {
    await downloadEntries(meta.key, filters.value)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '导出失败'
  }
}

function openCreate(event?: Event) {
  createValues.value = Object.fromEntries(meta.fields.map((field) => [field, '']))
  errorMessage.value = ''
  lastReceipt.value = ''
  inspectedEvidence.value = null
  if (event) {
    // 每次打开登记弹窗都是一次真实交互，落一笔本轮证据。
    recordModalOpen(event, { route: route.path, label: `${meta.name}登记弹窗` })
  }
  reloadEvidence()
  showCreate.value = true
}

async function submitCreate() {
  creating.value = true
  errorMessage.value = ''
  lastReceipt.value = ''
  try {
    const result = await createEntry(meta.key, createValues.value)
    if (!result.ok) throw new Error(result.message)
    showCreate.value = false
    createValues.value = Object.fromEntries(meta.fields.map((field) => [field, '']))
    if (isThreshold) reloadEvidence()
    lastReceipt.value = result.message
    await reload()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '登记失败'
  } finally {
    creating.value = false
  }
}

async function runAction(action: string, row: EntryRow) {
  errorMessage.value = ''
  lastReceipt.value = ''
  try {
    const result = await applyAction(meta.key, Number(row.id), action)
    if (isThreshold) reloadEvidence()
    lastReceipt.value = result.message
    if (!result.ok) {
      errorMessage.value = result.message
      return
    }
    await reload()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '操作失败'
    lastReceipt.value = errorMessage.value
  }
}

async function batchConfirm() {
  errorMessage.value = ''
  try {
    const result = await batchRunAction(meta.key, '提交确认')
    errorMessage.value = result.message
    await reload()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '批量确认失败'
  }
}

async function resetCurrentModule() {
  if (confirm(`确定要重置${meta.name}模块为初始示例数据吗？`)) {
    resetModule(meta.key)
    await reload()
  }
}

let requestNumber = 0
async function reload() {
  const current = ++requestNumber
  errorMessage.value = ''
  try {
    const payload = await listEntries(meta.key, filters.value)
    if (current !== requestNumber) return
    rows.value = payload.items
    total.value = payload.total
  } catch (error) {
    if (current === requestNumber) errorMessage.value = error instanceof Error ? error.message : '业务列表读取失败'
  }
}

function onEvidenceUpdated() {
  reloadEvidence()
}

onMounted(() => {
  window.addEventListener(EVIDENCE_UPDATED_EVENT, onEvidenceUpdated)
  reloadEvidence()
  void reload()
})

onBeforeUnmount(() => {
  window.removeEventListener(EVIDENCE_UPDATED_EVENT, onEvidenceUpdated)
})
</script>
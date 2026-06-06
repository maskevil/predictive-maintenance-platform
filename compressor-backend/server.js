const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }))
app.use(express.json({ limit: '200kb' }))

const PORT = 8000
const API = '/api/v1'
const HISTORY_FILE = path.join(__dirname, 'history.json')
const MAX_HISTORY = 200
const INTENT_TTL = 30 * 60 * 1000 // 30分钟过期

// ============ MOCK DATA ============

const SPACES = [
  {
    space_id: '0',
    spacename: 'Default Workspace',
    description: 'Development workspace',
    avatar_url: null,
    role_type: 0,
    user_id_str: 'dev-user',
    creator_id_str: 'dev-user',
    space_create_time: Date.now(),
    space_update_time: Date.now(),
    app_ids: null,
    space_type: 0,
    connectors: null,
    hide_operation: false,
    display_local_plugin: false,
  },
]

const MODEL = {
  id: 1,
  name: 'GPT-4o',
  provider: 'openai',
  model_type: 'llm',
  is_active: true,
  is_system_model: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

// Ontology mock data
const ONTOLOGY_ENTITY = {
  entityInstanceId: '4:compressor:1234',
  name: '1#压缩机',
  type: '压缩机本体',
  station: 'XX站',
  properties: {
    model: 'C-401',
    manufacturer: 'Siemens',
    ratedPower: '5500kW',
  },
}

const MATCHED_LOGIC = {
  matched: true,
  logicTitle: 'XX压缩机润滑油压力低低联锁逻辑',
  entityInstanceId: '4:compressor:1234',
  logicContent:
    '当润滑油压力 < 0.1MPa 持续3秒,触发低低报警;当压力 < 0.05MPa 持续1秒,触发紧急停机...',
}

const HOP_RESULT = {
  hopCount: 2,
  entityCount: 8,
  relationCount: 12,
  entities: [
    { id: 'tank', name: '油箱', type: '容器', relation: '供油源' },
    { id: 'pump1', name: '1#油泵', type: '动力设备', relation: '供油' },
    { id: 'pump2', name: '2#油泵', type: '动力设备', relation: '备用' },
    { id: 'filter', name: '油过滤器', type: '过滤设备', relation: '过滤' },
    { id: 'cooler', name: '空冷器', type: '冷却设备', relation: '冷却' },
    { id: 'manifold', name: '供油总管', type: '管道', relation: '分配' },
    { id: 'bearing1', name: '驱动端轴承', type: '轴承', relation: '润滑' },
    { id: 'bearing2', name: '非驱动端轴承', type: '轴承', relation: '润滑' },
  ],
  relations: [
    { from: 'tank', to: 'pump1', type: '供油', medium: '润滑油' },
    { from: 'tank', to: 'pump2', type: '供油', medium: '润滑油' },
    { from: 'pump1', to: 'filter', type: '加压输出', medium: '润滑油' },
    { from: 'pump2', to: 'filter', type: '加压输出', medium: '润滑油' },
    { from: 'filter', to: 'cooler', type: '过滤后输出', medium: '润滑油' },
    { from: 'cooler', to: 'manifold', type: '冷却后输出', medium: '润滑油' },
    { from: 'manifold', to: 'bearing1', type: '分配', medium: '润滑油' },
    { from: 'manifold', to: 'bearing2', type: '分配', medium: '润滑油' },
  ],
  sensorIds: ['aPISA4X41', 'aPdIA4X52', 'aTIA4X51', 'aAI6_02', 'aPISA4X42', 'aPISA4X43', 'aPISA4X44'],
}

const SENSORS = [
  {
    sensorId: 'aPISA4X41',
    sensorName: '供油总管压力',
    currentValue: 0.12,
    unit: 'MPa',
    status: 'normal',
    trend: 'stable',
    threshold: 0.1,
    dataPoints: [
      { timestamp: new Date(Date.now() - 1200000).toISOString(), value: 0.15 },
      { timestamp: new Date(Date.now() - 900000).toISOString(), value: 0.14 },
      { timestamp: new Date(Date.now() - 600000).toISOString(), value: 0.13 },
      { timestamp: new Date(Date.now() - 300000).toISOString(), value: 0.12 },
      { timestamp: new Date().toISOString(), value: 0.12 },
    ],
  },
  {
    sensorId: 'aPdIA4X52',
    sensorName: '油过滤器差压',
    currentValue: 145,
    unit: 'kPa',
    status: 'critical',
    trend: 'rising',
    threshold: 120,
    dataPoints: [
      { timestamp: new Date(Date.now() - 1200000).toISOString(), value: 85 },
      { timestamp: new Date(Date.now() - 900000).toISOString(), value: 105 },
      { timestamp: new Date(Date.now() - 600000).toISOString(), value: 125 },
      { timestamp: new Date(Date.now() - 300000).toISOString(), value: 140 },
      { timestamp: new Date().toISOString(), value: 145 },
    ],
  },
  {
    sensorId: 'aTIA4X51',
    sensorName: '轴承温度',
    currentValue: 54,
    unit: '°C',
    status: 'alarm',
    trend: 'rising',
    threshold: 75,
    dataPoints: [
      { timestamp: new Date(Date.now() - 1200000).toISOString(), value: 35 },
      { timestamp: new Date(Date.now() - 900000).toISOString(), value: 40 },
      { timestamp: new Date(Date.now() - 600000).toISOString(), value: 46 },
      { timestamp: new Date(Date.now() - 300000).toISOString(), value: 51 },
      { timestamp: new Date().toISOString(), value: 54 },
    ],
  },
  {
    sensorId: 'aAI6_02',
    sensorName: '1#油泵电流',
    currentValue: 105,
    unit: 'A',
    status: 'normal',
    trend: 'stable',
    threshold: 180,
    dataPoints: [
      { timestamp: new Date(Date.now() - 1200000).toISOString(), value: 105 },
      { timestamp: new Date(Date.now() - 900000).toISOString(), value: 105 },
      { timestamp: new Date(Date.now() - 600000).toISOString(), value: 104 },
      { timestamp: new Date(Date.now() - 300000).toISOString(), value: 106 },
      { timestamp: new Date().toISOString(), value: 105 },
    ],
  },
]

const DIAGNOSIS_OUTPUT = {
  matchStatus: 'mismatch',
  anomalyDescription:
    '告警触发但供油总管压力传感器 aPISA4X41 值为 0.12MPa（正常范围），与低低报警矛盾',
  faultChain: [
    {
      step: 1,
      from: '油过滤器堵塞',
      to: '过滤器差压升高',
      relation: '导致',
      evidence: 'aPdIA4X52=145kPa > 120kPa',
      status: 'confirmed',
    },
    {
      step: 2,
      from: '过滤器差压升高',
      to: '供油流量不足',
      relation: '导致',
      evidence: '从差压趋势推断',
      status: 'inferred',
    },
    {
      step: 3,
      from: '供油流量不足',
      to: '局部油压低触发报警',
      relation: '导致',
      evidence: 'PLC低低报警信号已触发',
      status: 'confirmed',
    },
    {
      step: 4,
      from: '供油流量不足',
      to: '轴承温度升高',
      relation: '影响',
      evidence: 'aTIA4X51=54°C > 正常35°C',
      status: 'confirmed',
    },
  ],
  top3RootCauses: [
    {
      rank: 1,
      cause: '油过滤器严重堵塞',
      confidence: 'high',
      confidenceScore: 92,
      supportingEvidence: [
        'aPdIA4X52 差压 145kPa 远超 120kPa 阈值',
        'aTIA4X51 温度 54°C 远超 35°C 正常值',
        '油泵电流 105A 稳定，排除油泵故障',
        '故障传播链与传感器数据完全一致',
      ],
      refutingEvidence: [],
      firstPrinciples:
        '润滑油系统的核心功能是持续、清洁地向轴承供油。当油过滤器堵塞时，过滤介质阻力增大，差压升高，导致通过过滤器的油流量下降。流量不足会导致供油总管压力不足（即使总管传感器暂时正常，局部压力可能已低于阈值），同时轴承因润滑不足导致温度升高。',
      caseEvidence: {
        matchCount: 2,
        avgSimilarity: 0.81,
        cases: [
          {
            caseId: 'C2024-0315',
            device: 'XX站2#压缩机',
            date: '2024-03-15',
            similarity: 0.89,
            sensorPattern: 'aPdIA4X52↑ + aTIA4X51↑ + aPISA4X41↓',
            resolution: '切换至备用过滤器，48h后拆卸清洗滤芯',
            outcome: '油压恢复正常，温升回落',
            alignment: 'fully_supported',
          },
          {
            caseId: 'C2024-1120',
            device: 'YY站1#压缩机',
            date: '2024-11-20',
            similarity: 0.72,
            sensorPattern: 'aPdIA4X52↑ + aPISA4X41↓',
            resolution: '清洗滤芯后恢复正常',
            outcome: '油压恢复',
            alignment: 'partially_supported',
          },
        ],
      },
    },
    {
      rank: 2,
      cause: 'aPISA4X41 压力变送器故障',
      confidence: 'low',
      confidenceScore: 31,
      supportingEvidence: [
        'aPISA4X41=0.12MPa 在正常范围内，但低低报警已触发',
        '压力变送器取压管堵塞会导致测量值偏高',
      ],
      refutingEvidence: [
        'aPdIA4X52 和 aTIA4X51 同时异常，三传感器同时故障概率极低',
        '油过滤器差压异常可独立解释整个故障链',
      ],
      firstPrinciples:
        '压力变送器通过取压管感知工艺介质压力。若取压管堵塞或变送器膜片损坏，测量值可能偏离真实值。但多传感器交叉验证降低了此可能性。',
    },
    {
      rank: 3,
      cause: '油路分配阀异常导致支路压力不平衡',
      confidence: 'very_low',
      confidenceScore: 8,
      supportingEvidence: ['无法完全排除机械故障可能性'],
      refutingEvidence: ['无分配阀相关传感器数据', '油过滤器差压异常更优先解释'],
      firstPrinciples:
        '润滑油经分配阀送至各润滑点。若分配阀卡涩或内漏，可能导致部分支路压力异常而触发区域报警。但此假设缺乏传感器数据支持。',
    },
  ],
  excludedCauses: [
    { cause: '油泵故障', reason: '油泵电流 105A 稳定，排除电机/泵体故障' },
    { cause: '油箱液位不足', reason: '无液位传感器报警，且油过滤器差压异常不由此导致' },
    { cause: '润滑油劣化', reason: '设备持续运行，劣化为渐进过程，不会导致突发差压变化' },
  ],
  suggestions: [
    '🔴 立即：切换至备用油过滤器（在线可操作）',
    '🟡 2h内：检查 aPISA4X41 压力变送器取压管是否通畅',
    '🟢 48h内：拆卸堵塞滤芯，分析堵塞物成分，判断污染源',
    '📊 持续：切换后每小时记录供油总管压力(aPISA4X41)、过滤器差压(aPdIA4X52)、轴承温度(aTIA4X51)',
  ],
}

// History store (persisted)
function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'))
  } catch { /* 使用默认值 */ }
  return [
    { id: 'diag-20250604-1415', timestamp: '2025-06-04T14:15:00Z', station: 'XX站', device: '1#压缩机', alarmTitle: '润滑油压力低低报警', rootCause: '油过滤器严重堵塞', confidence: 92, status: 'verified' },
    { id: 'diag-20250603-1030', timestamp: '2025-06-03T10:30:00Z', station: 'YY站', device: '2#压缩机', alarmTitle: '密封气流量异常', rootCause: '传感器故障', confidence: 45, status: 'incorrect' },
    { id: 'diag-20250603-1415', timestamp: '2025-06-03T14:15:00Z', station: 'YY站', device: '2#压缩机', alarmTitle: '密封气流量异常', rootCause: '压力变送器故障', confidence: 45, status: 'verified' },
    { id: 'diag-20250602-0900', timestamp: '2025-06-02T09:00:00Z', station: 'ZZ站', device: '3#压缩机', alarmTitle: '干气密封差压低报警', rootCause: '密封气过滤器堵塞', confidence: 88, status: 'verified' },
  ]
}

function saveHistory(data) {
  try { fs.writeFileSync(HISTORY_FILE, JSON.stringify(data.slice(0, MAX_HISTORY), null, 2), 'utf-8') }
  catch (e) { console.warn('Failed to save history') }
}

let historyStore = loadHistory()

// Intent cache with TTL
const intentCache = new Map()
setInterval(() => {
  const now = Date.now()
  for (const [key, val] of intentCache) { if (now > val.expires) intentCache.delete(key) }
}, 5 * 60 * 1000)

// ============ HELPER: SSE STREAM ============

function sseStream(req, res, steps) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  })

  let stepIndex = 0
  let timer1 = null
  let timer2 = null
  let closed = false

  function clearTimers() {
    if (timer1) { clearTimeout(timer1); timer1 = null }
    if (timer2) { clearTimeout(timer2); timer2 = null }
  }

  function sendNext() {
    if (closed) return
    if (stepIndex >= steps.length) {
      res.write(`event: complete\ndata: ${JSON.stringify({ message: 'All steps completed' })}\n\n`)
      res.end()
      return
    }

    const step = steps[stepIndex]
    res.write(`event: step_start\ndata: ${JSON.stringify({ step: step.step, title: step.title })}\n\n`)

    timer1 = setTimeout(() => {
      if (closed) return
      res.write(`event: step_result\ndata: ${JSON.stringify({ step: step.step, result: step.result })}\n\n`)

      timer2 = setTimeout(() => {
        if (closed) return
        res.write(`event: step_complete\ndata: ${JSON.stringify({ step: step.step, duration: step.duration })}\n\n`)
        stepIndex++
        sendNext()
      }, step.duration * 500)
    }, step.duration * 500)
  }

  sendNext()

  req.on('close', () => {
    closed = true
    clearTimers()
    console.log('SSE client disconnected, timers cleared')
  })
}

// ============ CORE AGENT-STUDIO API ENDPOINTS ============

// GET /api/v1/spaces/
app.get(`${API}/spaces/`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      space_list: SPACES,
      has_personal_space: true,
      team_space_num: 0,
      recently_used_space_list: [],
      space_total_num: 1,
      has_more: false,
    },
  })
})

// POST /api/v1/auth/refresh
app.post(`${API}/auth/refresh`, (req, res) => {
  res.json({
    success: true,
    data: { token: 'dev-token-mock-refreshed', access_token: 'dev-token-mock-refreshed' },
  })
})

// GET /api/v1/models/:spaceId
app.get(`${API}/models/:spaceId`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: { items: [MODEL], total: 1, page: 1, size: 100 },
  })
})

// POST /api/v1/agents/list
app.post(`${API}/agents/list`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: { agent_items: [], pagination: { total: 0, page: 1, pageSize: 20 } },
  })
})

// POST /api/v1/workflows/list
app.post(`${API}/workflows/list`, (req, res) => {
  res.json({ code: 200, message: 'success', data: { workflow_list: [], total: 0 } })
})

// POST /api/v1/workflows/search
app.post(`${API}/workflows/search`, (req, res) => {
  res.json({ code: 200, message: 'success', data: { workflow_list: [], total: 0 } })
})

// POST /api/v1/prompts/list
app.post(`${API}/prompts/list`, (req, res) => {
  res.json({ code: 0, msg: 'success', prompts: [], total: 0 })
})

// POST /api/v1/knowledge-base/list
app.post(`${API}/knowledge-base/list`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: { items: [], total: 0, page: 1, size: 20 },
  })
})

// GET /api/v1/embedding-models/:spaceId
app.get(`${API}/embedding-models/:spaceId`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: { items: [], total: 0, page: 1, size: 100 },
  })
})

// POST /api/v1/memory/repo/list
app.post(`${API}/memory/repo/list`, (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: { items: [], total: 0, page: 1, size: 20 },
  })
})

// ============ COMPRESSOR DIAGNOSIS SSE ENDPOINT ============

app.post(`${API}/compressor/diagnose`, (req, res) => {
  const { alarmText } = req.body || {}

  if (!alarmText || !alarmText.trim()) {
    return res.status(400).json({ code: 400, message: 'alarmText is required' })
  }

  const sessionId = `diag-${Date.now()}`

  // Parse intent from alarm text
  const intent = {
    stationName: 'XX站',
    compressorName: '1#压缩机',
    alarmTitle: '润滑油压力低低报警',
    currentValue: 0.05,
    unit: 'MPa',
    threshold: 0.1,
    alarmLevel: 'critical',
  }
  intentCache.set(sessionId, { intent, expires: Date.now() + INTENT_TTL })

  const steps = [
    {
      step: 1,
      title: '意图解析',
      duration: 0.5,
      result: intent,
    },
    {
      step: 2,
      title: '实体定位',
      duration: 0.6,
      result: ONTOLOGY_ENTITY,
    },
    {
      step: 3,
      title: '逻辑匹配',
      duration: 0.5,
      result: MATCHED_LOGIC,
    },
    {
      step: 4,
      title: '关系探索',
      duration: 0.8,
      result: HOP_RESULT,
    },
    {
      step: 5,
      title: '传感器数据采集',
      duration: 1.0,
      result: SENSORS,
    },
    {
      step: 6,
      title: '逻辑验证与第一性原理推理',
      duration: 2.1,
      result: DIAGNOSIS_OUTPUT,
    },
    {
      step: 7,
      title: '诊断报告输出',
      duration: 0.5,
      result: { ...DIAGNOSIS_OUTPUT, sessionId },
    },
  ]

  sseStream(req, res, steps)
})

// ============ COMPRESSOR HISTORY ENDPOINTS ============

// GET /api/v1/compressor/history
app.get(`${API}/compressor/history`, (req, res) => {
  const { station, device, keyword } = req.query
  let filtered = [...historyStore]

  if (keyword) {
    const kw = keyword.toLowerCase()
    filtered = filtered.filter(
      (h) =>
        h.station.toLowerCase().includes(kw) ||
        h.device.toLowerCase().includes(kw) ||
        h.alarmTitle.toLowerCase().includes(kw) ||
        h.rootCause.toLowerCase().includes(kw)
    )
  }
  if (station) filtered = filtered.filter((h) => h.station === station)
  if (device) filtered = filtered.filter((h) => h.device === device)

  res.json({ code: 200, data: filtered })
})

// POST /api/v1/compressor/history - expert feedback submission
app.post(`${API}/compressor/history`, (req, res) => {
  const { sessionId, accuracy, correctedRootCause, notes, intent, diagnosis } = req.body || {}
  if (!sessionId) return res.status(400).json({ code: 400, message: 'sessionId required' })

  const cached = intentCache.get(sessionId)
  const savedIntent = cached?.intent || intent || {}
  const entry = {
    id: sessionId, timestamp: new Date().toISOString(),
    station: savedIntent.stationName || '', device: savedIntent.compressorName || '',
    alarmTitle: savedIntent.alarmTitle || '',
    rootCause: correctedRootCause || diagnosis?.top3RootCauses?.[0]?.cause || '',
    confidence: diagnosis?.top3RootCauses?.[0]?.confidenceScore || 0,
    status: accuracy === 'correct' ? 'verified' : 'incorrect',
    expertFeedback: { sessionId, accuracy, correctedRootCause, notes, timestamp: new Date().toISOString() },
  }

  historyStore.unshift(entry)
  if (historyStore.length > MAX_HISTORY) historyStore = historyStore.slice(0, MAX_HISTORY)
  intentCache.delete(sessionId)
  saveHistory(historyStore)

  res.json({ code: 200, message: 'Feedback submitted', data: entry })
})

// ============ HEALTH ============

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`Compressor Diagnosis Backend running on http://localhost:${PORT}`)
  console.log(`API base: http://localhost:${PORT}${API}`)
  console.log('Endpoints:')
  console.log(`  POST ${API}/compressor/diagnose  (SSE streaming)`)
  console.log(`  GET  ${API}/compressor/history`)
  console.log(`  POST ${API}/compressor/history`)
  console.log(`  + all agent-studio core APIs`)
})

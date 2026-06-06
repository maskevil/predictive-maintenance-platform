import type { DiagnosisOutput, SensorData, HistoryItem } from './types'

export const mockSensorData: SensorData[] = [
  {
    sensorId: 'aPISA4X41',
    sensorName: '供油总管压力',
    currentValue: 0.12,
    unit: 'MPa',
    status: 'normal',
    trend: 'stable',
    threshold: 0.1,
    dataPoints: [
      { timestamp: '2024-01-15T10:00:00Z', value: 0.15 },
      { timestamp: '2024-01-15T10:05:00Z', value: 0.14 },
      { timestamp: '2024-01-15T10:10:00Z', value: 0.13 },
      { timestamp: '2024-01-15T10:15:00Z', value: 0.12 },
      { timestamp: '2024-01-15T10:20:00Z', value: 0.12 },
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
      { timestamp: '2024-01-15T10:00:00Z', value: 85 },
      { timestamp: '2024-01-15T10:05:00Z', value: 105 },
      { timestamp: '2024-01-15T10:10:00Z', value: 125 },
      { timestamp: '2024-01-15T10:15:00Z', value: 140 },
      { timestamp: '2024-01-15T10:20:00Z', value: 145 },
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
      { timestamp: '2024-01-15T10:00:00Z', value: 35 },
      { timestamp: '2024-01-15T10:05:00Z', value: 40 },
      { timestamp: '2024-01-15T10:10:00Z', value: 46 },
      { timestamp: '2024-01-15T10:15:00Z', value: 51 },
      { timestamp: '2024-01-15T10:20:00Z', value: 54 },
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
      { timestamp: '2024-01-15T10:00:00Z', value: 105 },
      { timestamp: '2024-01-15T10:05:00Z', value: 105 },
      { timestamp: '2024-01-15T10:10:00Z', value: 104 },
      { timestamp: '2024-01-15T10:15:00Z', value: 106 },
      { timestamp: '2024-01-15T10:20:00Z', value: 105 },
    ],
  },
]

export const mockDiagnosisOutput: DiagnosisOutput = {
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
      evidence: 'aTIA4X51=54°C > 35°C',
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
        '润滑油系统的核心功能是持续、清洁地向轴承供油。当油过滤器堵塞时，过滤介质阻力增大，差压升高，导致通过过滤器的油流量下降。流量不足会导致供油总管压力不足（即使总管传感器暂时正常，局部/动态压力可能已低于低低阈值），同时轴承因润滑不足导致温度升高。',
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
        'aPISA4X41=0.12MPa 在正常范围内，但低低报警已触发（传感器可能虚高）',
        '压力变送器取压管堵塞会导致测量值偏高且反应迟钝',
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
      refutingEvidence: [
        '无分配阀相关传感器数据',
        '油过滤器差压异常更优先解释',
      ],
      firstPrinciples:
        '润滑油经分配阀送至各润滑点。若分配阀卡涩或内漏，可能导致部分支路压力异常而触发区域报警。但此假设缺乏传感器数据支持。',
    },
  ],
  excludedCauses: [
    {
      cause: '油泵故障',
      reason: '油泵电流 105A 稳定，排除电机/泵体故障',
    },
    {
      cause: '油箱液位不足',
      reason: '无液位传感器报警，且油过滤器差压异常不由此导致',
    },
    {
      cause: '润滑油劣化',
      reason: '设备持续运行，劣化为渐进过程，不会导致突发差压变化',
    },
  ],
  suggestions: [
    '🔴 立即：切换至备用油过滤器（在线可操作）',
    '🟡 2h内：检查 aPISA4X41 压力变送器取压管是否通畅',
    '🟢 48h内：拆卸堵塞滤芯，分析堵塞物成分，判断污染源',
    '📊 持续：切换后每小时记录供油总管压力(aPISA4X41)、过滤器差压(aPdIA4X52)、轴承温度(aTIA4X51)',
  ],
}

export const mockHistoryItems: HistoryItem[] = [
  {
    id: 'diag-20240604-1415',
    timestamp: '2024-06-04T14:15:00Z',
    station: 'XX站',
    device: '1#压缩机',
    alarmTitle: 'Oil Pressure Low-Low',
    rootCause: 'Oil Filter Blockage',
    confidence: 92,
    status: 'verified',
  },
  {
    id: 'diag-20240603-1030',
    timestamp: '2024-06-03T10:30:00Z',
    station: 'YY站',
    device: '2#压缩机',
    alarmTitle: 'Seal Gas Flow Abnormal',
    rootCause: 'Sensor Fault',
    confidence: 45,
    status: 'incorrect',
  },
  {
    id: 'diag-20240603-1415',
    timestamp: '2024-06-03T14:15:00Z',
    station: 'YY站',
    device: '2#压缩机',
    alarmTitle: 'Seal Gas Flow Abnormal',
    rootCause: 'Sensor Fault',
    confidence: 45,
    status: 'verified',
  },
]

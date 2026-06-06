import React, { useState } from 'react'
import { Gauge, Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react'

const SUBSYSTEMS = [
  { id: 'oil', label: '润滑油系统' },
  { id: 'seal', label: '干气密封系统' },
  { id: 'isolate', label: '隔离气系统' },
  { id: 'compressor', label: '压缩机本体' },
  { id: 'motor', label: '主电机及轴承' },
]

const ALL_SENSORS = [
  { id: 'aPISA4X41', name: '供油总管压力1', value: 0.12, unit: 'MPa', limit: 0.1, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 0.3] },
  { id: 'aPISA4X42', name: '供油总管压力2', value: 0.11, unit: 'MPa', limit: 0.1, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 0.3] },
  { id: 'aPISA4X43', name: '供油总管压力3', value: 0.13, unit: 'MPa', limit: 0.1, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 0.3] },
  { id: 'aPISA4X44', name: '供油总管压力4', value: 0.12, unit: 'MPa', limit: 0.1, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 0.3] },
  { id: 'aPdIA4X52', name: '油过滤器差压', value: 145, unit: 'kPa', limit: 120, status: 'critical', trend: 'rising', subsystem: 'oil', range: [0, 200] },
  { id: 'aTIA4X51', name: '油箱温度', value: 54, unit: '°C', limit: 35, status: 'alarm', trend: 'rising', subsystem: 'oil', range: [0, 80] },
  { id: 'aTIA0X81', name: '空冷后油温', value: 42, unit: '°C', limit: 55, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 80] },
  { id: 'aTIA4X52', name: '油过滤器后温度', value: 38, unit: '°C', limit: 60, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 80] },
  { id: 'aLIA4X51', name: '油箱液位', value: 48, unit: '%', limit: 40, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 100] },
  { id: 'aAI6_02', name: '1#油泵电流', value: 105, unit: 'A', limit: 180, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 250] },
  { id: 'aAI6_03', name: '2#油泵电流', value: 0.25, unit: 'A', limit: 180, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 250] },
  { id: 'aAI6_09', name: '空冷器风机转速', value: 1350, unit: 'rpm', limit: 1575, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 1800] },
  { id: 'dVSA4X81', name: '空冷器风机振动', value: 8.2, unit: 'mm/s', limit: 15, status: 'normal', trend: 'stable', subsystem: 'oil', range: [0, 20] },
  { id: 'aPdIA4X63', name: '密封气过滤器差压', value: 45, unit: 'kPa', limit: 120, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 150] },
  { id: 'aPdT4X69', name: '聚结器差压', value: 88, unit: 'kPa', limit: 150, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 200] },
  { id: 'aLT4X61', name: '聚结器液位', value: 250, unit: 'mm', limit: 400, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 500] },
  { id: 'aTT4X61', name: '密封气加热温度', value: 85, unit: '°C', limit: 150, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 180] },
  { id: 'aFIA4X61', name: '驱动端密封气流量', value: 28, unit: 'Nm³/h', limit: 50, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 60] },
  { id: 'aFIA4X62', name: '非驱动端密封气流量', value: 26, unit: 'Nm³/h', limit: 50, status: 'normal', trend: 'stable', subsystem: 'seal', range: [0, 60] },
  { id: 'aPT4X69', name: '隔离气总管压力', value: 520, unit: 'kPa', limit: 800, status: 'normal', trend: 'stable', subsystem: 'isolate', range: [0, 1000] },
  { id: 'aPdIA4X65', name: '隔离气过滤器差压', value: 35, unit: 'kPa', limit: 80, status: 'normal', trend: 'stable', subsystem: 'isolate', range: [0, 100] },
  { id: 'aPI4X01', name: '压缩机入口压力', value: 0.76, unit: 'MPa', limit: 1.2, status: 'normal', trend: 'rising', subsystem: 'compressor', range: [0, 1.5] },
  { id: 'aPI4X02', name: '压缩机出口压力', value: 4.2, unit: 'MPa', limit: 5.0, status: 'normal', trend: 'falling', subsystem: 'compressor', range: [0, 6] },
  { id: 'aTTcaT4X61', name: '驱动端轴承温度', value: 62, unit: '°C', limit: 70, status: 'alarm', trend: 'rising', subsystem: 'compressor', range: [0, 100] },
  { id: 'aTTcaT4X62', name: '非驱动端轴承温度', value: 58, unit: '°C', limit: 70, status: 'normal', trend: 'stable', subsystem: 'compressor', range: [0, 100] },
  { id: 'CT-101', name: '主电机定子电流', value: 380, unit: 'A', limit: 450, status: 'normal', trend: 'stable', subsystem: 'motor', range: [0, 500] },
  { id: 'aTTcaT4X63', name: '电机驱动端轴承温度', value: 55, unit: '°C', limit: 75, status: 'normal', trend: 'stable', subsystem: 'motor', range: [0, 100] },
  { id: 'aTTcaT4X64', name: '电机非驱动端轴承温度', value: 52, unit: '°C', limit: 75, status: 'normal', trend: 'stable', subsystem: 'motor', range: [0, 100] },
  { id: 'aFIA4X71', name: '电机进油流量', value: 18, unit: 'L/min', limit: 25, status: 'normal', trend: 'stable', subsystem: 'motor', range: [0, 30] },
  { id: 'aFIA4X72', name: '励磁机流量', value: 12, unit: 'L/min', limit: 20, status: 'normal', trend: 'stable', subsystem: 'motor', range: [0, 25] },
]

export const SensorDataPage: React.FC = () => {
  const [activeSub, setActiveSub] = useState('oil')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  let filtered = ALL_SENSORS.filter((s) => s.subsystem === activeSub)
  if (statusFilter) filtered = filtered.filter((s) => s.status === statusFilter)

  const totals = { total: ALL_SENSORS.length, normal: ALL_SENSORS.filter((s) => s.status === 'normal').length, alarm: ALL_SENSORS.filter((s) => s.status === 'alarm').length, critical: ALL_SENSORS.filter((s) => s.status === 'critical').length }

  const getBarColor = (v: number, limit: number) => {
    const pct = (v / limit) * 100
    if (pct > 100) return 'bg-red-500'
    if (pct > 80) return 'bg-amber-500'
    return 'bg-emerald-500'
  }

  const getStatusStyle = (s: string) => s === 'critical' ? 'border-red-500/30 bg-red-500/5' : s === 'alarm' ? 'border-amber-500/30 bg-amber-500/5' : 'border-emerald-500/30 bg-emerald-500/5'
  const getValueColor = (s: string) => s === 'critical' ? 'text-red-400' : s === 'alarm' ? 'text-amber-400' : 'text-emerald-400'
  const getTrendIcon = (t: string) => t === 'rising' ? <TrendingUp className="w-3 h-3 text-red-400" /> : t === 'falling' ? <TrendingDown className="w-3 h-3 text-blue-400" /> : <Minus className="w-3 h-3 text-gray-500" />
  const getTrendLabel = (t: string) => t === 'rising' ? '上升' : t === 'falling' ? '下降' : '稳定'

  return (
    <div className="h-full overflow-auto p-4">
      <div className="max-w-[1600px] mx-auto space-y-4">

        {/* 顶部统计 + 过滤 */}
        <div className="flex items-center gap-4">
          {[{ key: null, label: '总计', value: totals.total, color: 'text-white' },
            { key: 'normal', label: '正常', value: totals.normal, color: 'text-emerald-400' },
            { key: 'alarm', label: '告警', value: totals.alarm, color: 'text-amber-400' },
            { key: 'critical', label: '异常', value: totals.critical, color: 'text-red-400' }].map((f) => (
            <button key={f.label} onClick={() => setStatusFilter(f.key === statusFilter ? null : f.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all ${
                f.key === statusFilter ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-gray-800 bg-[#151922] hover:border-gray-700'
              }`}>
              <span className={f.color}>{f.key && <span className={`w-2 h-2 rounded-full inline-block mr-1 ${f.key === 'critical' ? 'bg-red-500' : f.key === 'alarm' ? 'bg-amber-500' : 'bg-emerald-500'}`} />}{f.label}</span>
              <span className="text-xl font-bold">{f.value}</span>
            </button>
          ))}
        </div>

        {/* 子系统 Tab */}
        <div className="flex gap-1 bg-[#151922] rounded-lg p-1 border border-gray-800">
          {SUBSYSTEMS.map((sub) => (
            <button key={sub.id} onClick={() => setActiveSub(sub.id)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                activeSub === sub.id ? 'bg-blue-600/20 text-blue-400 shadow-sm' : 'text-gray-500 hover:text-gray-300'
              }`}>{sub.label}</button>
          ))}
        </div>

        {/* 传感器卡片网格 */}
        <div className="grid grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((s) => {
            const pct = Math.min((s.value / (s.limit * 1.2)) * 100, 100)
            return (
              <div key={s.id} className={`rounded-lg border p-3 ${getStatusStyle(s.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400 font-mono">{s.id}</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(s.trend)}
                    <Activity className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mb-2">{s.name}</p>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-2xl font-bold ${getValueColor(s.status)}`}>{s.value}</span>
                  <span className="text-xs text-gray-500">{s.unit}</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mb-2">
                  <div className={`h-full rounded-full ${getBarColor(s.value, s.limit)}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">阈值: {s.limit}{s.unit}</span>
                  <span className="text-gray-600">{getTrendLabel(s.trend)}</span>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </div>
  )
}

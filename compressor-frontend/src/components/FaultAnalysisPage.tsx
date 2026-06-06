import React from 'react'
import { TrendingUp, AlertTriangle, Wrench, Calendar } from 'lucide-react'

const STATS = [
  { icon: <AlertTriangle className="w-5 h-5 text-red-400" />, label: '总故障数', value: '47', sub: '近6个月', color: 'border-red-500/30 bg-red-500/5' },
  { icon: <Calendar className="w-5 h-5 text-blue-400" />, label: 'MTBF', value: '326h', sub: '平均无故障时间', color: 'border-blue-500/30 bg-blue-500/5' },
  { icon: <TrendingUp className="w-5 h-5 text-amber-400" />, label: '本月新增', value: '12', sub: '↑8% 环比', color: 'border-amber-500/30 bg-amber-500/5' },
  { icon: <Wrench className="w-5 h-5 text-purple-400" />, label: '待处理', value: '3', sub: '未复核诊断', color: 'border-purple-500/30 bg-purple-500/5' },
]

const MONTHLY_DATA = [
  { month: '1月', count: 5, max: 12 },
  { month: '2月', count: 8, max: 12 },
  { month: '3月', count: 6, max: 12 },
  { month: '4月', count: 9, max: 12 },
  { month: '5月', count: 7, max: 12 },
  { month: '6月', count: 12, max: 12 },
]

const FAULT_TYPES = [
  { type: '润滑油压力异常', count: 18, pct: 38, color: '#EF4444' },
  { type: '轴承温度异常', count: 12, pct: 26, color: '#F59E0B' },
  { type: '密封气流量异常', count: 8, pct: 17, color: '#8B5CF6' },
  { type: '过滤器差压异常', count: 6, pct: 13, color: '#3B82F6' },
  { type: '其他', count: 3, pct: 6, color: '#6B7280' },
]

const TOP_SENSORS = [
  { rank: 1, tag: 'aTIA4X51', name: '轴承温度', count: 23, trend: 'up' },
  { rank: 2, tag: 'aPdIA4X52', name: '油过滤器差压', count: 18, trend: 'up' },
  { rank: 3, tag: 'aPISA4X41', name: '供油总管压力', count: 15, trend: 'stable' },
  { rank: 4, tag: 'aTIA4X52', name: '油过滤器温度', count: 11, trend: 'down' },
  { rank: 5, tag: 'aFIA4X61', name: '密封气流量', count: 9, trend: 'down' },
]

const HISTORY = [
  { time: '06-04 14:15', device: 'XX站1#压缩机', alarm: '润滑油压力低低报警', cause: '油过滤器堵塞', status: 'verified' },
  { time: '06-03 10:30', device: 'YY站2#压缩机', alarm: '密封气流量异常', cause: '传感器故障', status: 'incorrect' },
  { time: '06-03 09:15', device: 'XX站1#压缩机', alarm: '轴承温度高报警', cause: '润滑不足', status: 'verified' },
  { time: '06-02 16:40', device: 'ZZ站3#压缩机', alarm: '干气密封差压低', cause: '过滤器堵塞', status: 'verified' },
  { time: '06-01 08:20', device: 'XX站1#压缩机', alarm: '润滑油压力低报警', cause: '油泵电流波动', status: 'verified' },
  { time: '05-30 22:10', device: 'YY站2#压缩机', alarm: '隔离气压力低', cause: '仪表风源异常', status: 'incorrect' },
]

export const FaultAnalysisPage: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-[#0F1115] text-white">
      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-[1400px] mx-auto space-y-4">

          {/* 统计卡片 */}
          <div className="grid grid-cols-4 gap-4">
            {STATS.map((s) => (
              <div key={s.label} className={`rounded-lg border p-4 ${s.color}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-400">{s.label}</span>
                  {s.icon}
                </div>
                <div className="text-2xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-xs text-gray-500">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* 趋势图 + 故障分布 */}
          <div className="grid grid-cols-2 gap-4">
            {/* 月度趋势 */}
            <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-4">故障频次趋势</h3>
              <div className="flex items-end justify-between gap-2 h-48 px-2">
                {MONTHLY_DATA.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs text-gray-400">{m.count}</span>
                    <div className="w-full bg-gradient-to-t from-blue-600/60 to-blue-400/30 rounded-t-md hover:from-blue-500 hover:to-blue-300/40 transition-all"
                      style={{ height: `${(m.count / m.max) * 100}%` }} />
                    <span className="text-xs text-gray-500">{m.month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 故障类型分布 */}
            <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-4">故障类型分布</h3>
              <div className="space-y-3">
                {FAULT_TYPES.map((f) => (
                  <div key={f.type}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-400">{f.type}</span>
                      <span className="text-gray-500">{f.count}次 ({f.pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${f.pct}%`, backgroundColor: f.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 高频传感器 + 历史列表 */}
          <div className="grid grid-cols-2 gap-4">
            {/* 高频告警传感器 */}
            <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-4">高频告警传感器 Top 5</h3>
              <div className="space-y-2">
                {TOP_SENSORS.map((s) => (
                  <div key={s.rank} className="flex items-center gap-3 p-2 rounded-md bg-[#1A1D2E]/50">
                    <span className="text-xs font-bold text-gray-500 w-5">#{s.rank}</span>
                    <span className="text-xs font-mono text-gray-300 w-24">{s.tag}</span>
                    <span className="text-xs text-gray-400 flex-1">{s.name}</span>
                    <span className="text-xs font-medium text-gray-200">{s.count}次</span>
                    <span className={`text-xs ${s.trend === 'up' ? 'text-red-400' : s.trend === 'down' ? 'text-emerald-400' : 'text-gray-500'}`}>
                      {s.trend === 'up' ? '↑' : s.trend === 'down' ? '↓' : '→'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 历史故障列表 */}
            <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-4">近期故障记录</h3>
              <div className="space-y-1">
                {HISTORY.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-md hover:bg-[#1A1D2E]/50 text-xs">
                    <span className="text-gray-500 w-16">{h.time}</span>
                    <span className="text-gray-400 w-32 truncate">{h.device}</span>
                    <span className="text-gray-400 w-40 truncate">{h.alarm}</span>
                    <span className="text-gray-300 flex-1 truncate">{h.cause}</span>
                    <span className={`px-1.5 py-0.5 rounded text-xs ${h.status === 'verified' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                      {h.status === 'verified' ? '已确认' : '已纠正'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

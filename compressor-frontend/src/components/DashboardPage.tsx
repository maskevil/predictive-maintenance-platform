import React from 'react'
import { Activity, CheckCircle, AlertTriangle, Gauge, Cpu, Droplets, Wind, Zap, Thermometer } from 'lucide-react'

const STATS = [
  { icon: <Cpu className="w-5 h-5 text-blue-400" />, label: '设备总数', value: '12', sub: '台压缩机组', color: 'border-blue-500/30 bg-blue-500/5' },
  { icon: <CheckCircle className="w-5 h-5 text-emerald-400" />, label: '在线率', value: '91.7%', sub: '↑0.5% 较上周', color: 'border-emerald-500/30 bg-emerald-500/5' },
  { icon: <AlertTriangle className="w-5 h-5 text-amber-400" />, label: '今日告警', value: '3', sub: '↓2 环比昨日', color: 'border-amber-500/30 bg-amber-500/5' },
  { icon: <Activity className="w-5 h-5 text-purple-400" />, label: '待处理', value: '2', sub: '需专家复核', color: 'border-purple-500/30 bg-purple-500/5' },
]

const SUBSYSTEMS = [
  { name: '润滑油系统', status: 'normal', icon: <Droplets className="w-4 h-4" />, desc: '油过滤器差压偏高，建议关注' },
  { name: '干气密封系统', status: 'normal', icon: <Wind className="w-4 h-4" />, desc: '所有参数正常' },
  { name: '压缩机本体', status: 'warning', icon: <Cpu className="w-4 h-4" />, desc: '1#压缩机轴承温度偏高' },
  { name: '隔离气系统', status: 'normal', icon: <Zap className="w-4 h-4" />, desc: '所有参数正常' },
  { name: '主电机及轴承', status: 'normal', icon: <Thermometer className="w-4 h-4" />, desc: '电机电流稳定，温度正常' },
]

const RECENT = [
  { time: '10:45', station: 'XX站', device: '1#压缩机', alarm: '润滑油压力低低报警', cause: '油过滤器严重堵塞', confidence: 92, level: 'critical' },
  { time: '09:30', station: 'YY站', device: '2#压缩机', alarm: '轴承温度高报警', cause: '润滑不足导致温升', confidence: 78, level: 'warning' },
  { time: '08:15', station: 'XX站', device: '1#压缩机', alarm: '密封气流量低报警', cause: '过滤器堵塞', confidence: 88, level: 'normal' },
]

const SENSORS = [
  { tag: 'aPISA4X41', name: '供油总管压力', value: '0.12', unit: 'MPa', status: 'normal', trend: '─╱─' },
  { tag: 'aPdIA4X52', name: '油过滤器差压', value: '145', unit: 'kPa', status: 'critical', trend: '──╱' },
  { tag: 'aTIA4X51', name: '轴承温度', value: '54', unit: '°C', status: 'alarm', trend: '──╱' },
  { tag: 'aAI6_02', name: '1#油泵电流', value: '105', unit: 'A', status: 'normal', trend: '────' },
]

export const DashboardPage: React.FC = () => {
  return (
    <div className="h-full overflow-auto p-4">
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

        {/* 子系统状态 + 最近诊断 */}
        <div className="grid grid-cols-2 gap-4">
          {/* 子系统健康 */}
          <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-4">子系统健康状态</h3>
            <div className="space-y-2">
              {SUBSYSTEMS.map((sys) => (
                <div key={sys.name} className="flex items-center gap-3 p-2.5 rounded-md bg-[#1A1D2E]/50 border border-gray-800/50">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                    sys.status === 'normal' ? 'bg-emerald-500' : sys.status === 'warning' ? 'bg-amber-500' : 'bg-red-500'
                  }`} />
                  <div className={`${sys.status === 'normal' ? 'text-emerald-400' : sys.status === 'warning' ? 'text-amber-400' : 'text-red-400'}`}>
                    {sys.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-200">{sys.name}</div>
                    <div className="text-xs text-gray-500 truncate">{sys.desc}</div>
                  </div>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    sys.status === 'normal' ? 'bg-emerald-500/10 text-emerald-400' : sys.status === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                  }`}>
                    {sys.status === 'normal' ? '正常' : sys.status === 'warning' ? '关注' : '异常'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 最近诊断 */}
          <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-4">最近诊断</h3>
            <div className="space-y-2">
              {RECENT.map((r, i) => (
                <div key={i} className="p-3 rounded-md bg-[#1A1D2E]/50 border border-gray-800/50">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2 h-2 rounded-full ${
                      r.level === 'critical' ? 'bg-red-500' : r.level === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                    }`} />
                    <span className="text-xs text-gray-500">{r.time}</span>
                    <span className="text-xs text-gray-400">{r.station}{r.device}</span>
                  </div>
                  <div className="text-sm text-gray-200 mb-1">{r.alarm}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">根因: {r.cause}</span>
                    <span className="text-xs text-emerald-400">置信度 {r.confidence}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 关键传感器实时趋势 */}
        <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-300 mb-4">关键传感器实时趋势</h3>
          <div className="grid grid-cols-4 gap-4">
            {SENSORS.map((s) => (
              <div key={s.tag} className="p-3 rounded-md bg-[#1A1D2E]/50 border border-gray-800/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-gray-400">{s.tag}</span>
                  <span className={`w-2 h-2 rounded-full ${
                    s.status === 'critical' ? 'bg-red-500' : s.status === 'alarm' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                </div>
                <div className="text-xs text-gray-500 mb-2">{s.name}</div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-xl font-bold ${
                    s.status === 'critical' ? 'text-red-400' : s.status === 'alarm' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>{s.value}</span>
                  <span className="text-xs text-gray-500">{s.unit}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600 font-mono">{s.trend}</span>
                  <span className={`text-xs ${
                    s.status === 'critical' ? 'text-red-400' : s.status === 'alarm' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {s.status === 'critical' ? '⚠ 超阈值' : s.status === 'alarm' ? '⚠ 偏高' : '✓ 正常'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

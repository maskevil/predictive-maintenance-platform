import React from 'react'
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const SensorDashboard: React.FC = () => {
  const { sensorDataResult } = useDiagnosisStore()
  if (!sensorDataResult?.length) return <div className="h-full flex items-center justify-center text-gray-500"><p className="text-sm">暂无传感器数据</p></div>

  const icon = (t: string) => t === 'rising' ? <TrendingUp className="w-3.5 h-3.5 text-red-400" /> : t === 'falling' ? <TrendingDown className="w-3.5 h-3.5 text-blue-400" /> : <Minus className="w-3.5 h-3.5 text-gray-500" />
  const border = (s: string) => s === 'critical' ? 'border-red-500/30 bg-red-500/5' : s === 'alarm' ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-emerald-500/30 bg-emerald-500/5'
  const color = (s: string) => s === 'critical' ? 'text-red-400' : s === 'alarm' ? 'text-yellow-400' : 'text-emerald-400'
  const bar = (s: string) => s === 'critical' ? 'bg-red-500' : s === 'alarm' ? 'bg-yellow-500' : 'bg-emerald-500'

  return (
    <div className="h-full overflow-y-auto p-2">
      <div className="grid grid-cols-2 gap-3">
        {sensorDataResult.map((sensor) => {
          const maxVal = Math.max(...sensor.dataPoints.map((d) => d.value)) * 1.2
          const pct = Math.min((sensor.currentValue / maxVal) * 100, 100)
          return (
            <div key={sensor.sensorId} className={`rounded-lg border p-3 ${border(sensor.status)}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400 font-mono">{sensor.sensorId}</span>
                <Activity className="w-3.5 h-3.5 text-gray-600" />
              </div>
              <p className="text-xs text-gray-300 mb-2">{sensor.sensorName}</p>
              <div className="flex items-baseline gap-1 mb-2">
                <span className={`text-2xl font-bold ${color(sensor.status)}`}>{sensor.currentValue}</span>
                <span className="text-xs text-gray-500">{sensor.unit}</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mb-2">
                <div className={`h-full rounded-full ${bar(sensor.status)}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">阈值: {sensor.threshold}{sensor.unit}</span>
                <div className="flex items-center gap-1">{icon(sensor.trend)}<span className="text-gray-500">{sensor.trend === 'rising' ? '上升' : sensor.trend === 'falling' ? '下降' : '稳定'}</span></div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

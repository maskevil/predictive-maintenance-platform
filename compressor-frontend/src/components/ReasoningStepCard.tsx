import React from 'react'
import { Check, AlertTriangle, Clock, Route, Cog, Lightbulb, GitBranch, Trophy, ChevronDown, ChevronUp } from 'lucide-react'
import { useDiagnosisStore } from '../store'
import type { StepStatus } from '../types'

interface Props {
  stepNumber: number; title: string; status: StepStatus; duration?: number; isExpanded: boolean; onToggle: () => void
}

export const ReasoningStepCard: React.FC<Props> = ({ stepNumber, title, status, duration, isExpanded, onToggle }) => {
  const { intentResult, entityResult, logicResult, sensorDataResult, diagnosisResult } = useDiagnosisStore()

  const icon = status === 'completed' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> :
    status === 'running' ? <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" /> :
    <div className="w-2 h-2 rounded-full bg-gray-600" />

  const renderDetail = () => {
    switch (stepNumber) {
      case 1: return intentResult ? <div className="flex flex-wrap gap-2">{
        Object.entries(intentResult).map(([k, v]) => (
          <span key={k} className="px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">{k}: {String(v)}</span>))
      }</div> : null
      case 2: return entityResult ? <div className="space-y-1 text-sm text-gray-300"><p>实体名称: <span className="text-gray-200">{entityResult.name}</span></p><p>实体类型: <span className="text-gray-200">{entityResult.type}</span></p><p>站点: <span className="text-gray-200">{entityResult.station}</span></p><p>实体ID: <code className="text-xs bg-gray-800 px-1.5 py-0.5 rounded">{entityResult.entityInstanceId}</code></p></div> : null
      case 3: return logicResult ? <div className="space-y-2 text-sm"><p className="text-gray-300">匹配状态: {logicResult.matched ? <span className="text-emerald-400">✅ 已匹配</span> : <span className="text-red-400">❌ 未匹配</span>}</p><p className="text-gray-300">逻辑标题: <span className="text-gray-200">{logicResult.logicTitle}</span></p><div className="bg-gray-900 rounded-md p-3 text-xs text-gray-400 font-mono">{logicResult.logicContent}</div></div> : null
      case 5: return sensorDataResult ? <div className="space-y-2"><p className="text-sm text-gray-400">已采集 {sensorDataResult.length} 个传感器数据</p><div className="grid grid-cols-2 gap-2">{sensorDataResult.map((s) => (<div key={s.sensorId} className={`px-2 py-1.5 rounded-md text-xs ${s.status === 'critical' ? 'bg-red-500/10 border border-red-500/20 text-red-300' : s.status === 'alarm' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-300' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'}`}>{s.sensorId}: {s.currentValue}{s.unit}</div>))}</div></div> : null

      case 6: return diagnosisResult ? <div className="space-y-3">
        {diagnosisResult.matchStatus === 'mismatch' && <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-md p-3 flex items-start gap-2"><AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" /><div className="text-sm text-yellow-200">{diagnosisResult.anomalyDescription}</div></div>}
        <div className="flex items-center gap-2 text-xs text-gray-500"><hr className="flex-1 border-gray-800" /><span>启动第一性原理推理</span><hr className="flex-1 border-gray-800" /></div>
        <div><div className="flex items-center gap-2 text-sm text-gray-300"><Route className="w-4 h-4 text-blue-400" /><span className="font-medium">介质走向</span></div><p className="text-xs text-gray-400 pl-6">油箱 → 油泵 → 油过滤器 → 供油总管 → 轴承</p></div>
        <div><div className="flex items-center gap-2 text-sm text-gray-300"><Cog className="w-4 h-4 text-purple-400" /><span className="font-medium">功能逻辑</span></div><p className="text-xs text-gray-400 pl-6">油过滤器最大允许差压: 120kPa | 供油总管低低报警阈值: 0.1MPa | 轴承允许温度: ≤75°C</p></div>
        <div><div className="flex items-center gap-2 text-sm text-gray-300"><Lightbulb className="w-4 h-4 text-amber-400" /><span className="font-medium">物理原理推导</span></div><div className="flex gap-2 pl-6">{[{ name: '伯努利方程', ok: true }, { name: '流量-压降', ok: true }, { name: '热力学', ok: true }].map((t) => (<span key={t.name} className="px-2 py-0.5 rounded-full bg-gray-800 text-xs text-gray-400 border border-gray-700">{t.ok ? '✅' : '⚠️'} {t.name}</span>))}</div></div>
        <div><div className="flex items-center gap-2 text-sm text-gray-300"><GitBranch className="w-4 h-4 text-emerald-400" /><span className="font-medium">故障传播链</span></div><div className="pl-6 space-y-1">{diagnosisResult.faultChain.map((s) => (<div key={s.step} className="flex items-center gap-2 text-xs">{s.status === 'confirmed' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : s.status === 'inferred' ? <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" /> : <div className="w-3.5 h-3.5 rounded-full bg-gray-700" />}<span className="text-gray-400">{s.evidence}</span></div>))}</div></div>
        <div><div className="flex items-center gap-2 text-sm text-gray-300"><Trophy className="w-4 h-4 text-amber-400" /><span className="font-medium">根因排行 Top 3</span></div><div className="grid grid-cols-2 gap-2 mt-1">{diagnosisResult.top3RootCauses.slice(0, 2).map((rc) => (<div key={rc.rank} className="bg-gray-900/50 border border-gray-800 rounded-md p-2 space-y-1"><div className="flex items-center justify-between"><span className="text-xs text-gray-500">#{rc.rank}</span><span className="text-xs text-amber-400 font-medium">{rc.confidence === 'high' ? '高' : rc.confidence === 'low' ? '低' : '极低'}</span></div><p className="text-sm text-gray-200 font-medium">{rc.cause}</p><div className="h-1.5 bg-gray-800 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: `${rc.confidenceScore}%` }} /></div></div>))}</div></div>
      </div> : null

      case 7: return diagnosisResult ? <div className="space-y-2 text-sm"><p className="text-gray-300">诊断状态: <span className="text-emerald-400">✅ 诊断完成</span></p><p className="text-gray-300">匹配状态: {diagnosisResult.matchStatus === 'matched' ? <span className="text-emerald-400">数据匹配Logic规则</span> : <span className="text-yellow-400">数据不匹配，已启动第一性原理推理</span>}</p><div><p className="text-gray-500 text-xs mb-1">处理建议:</p>{diagnosisResult.suggestions.map((s, i) => (<p key={i} className="text-gray-300 text-xs">{s}</p>))}</div></div> : null

      default: return <p className="text-sm text-gray-500">步骤执行中...</p>
    }
  }

  return (
    <div className={`rounded-lg border transition-all ${status === 'completed' ? 'border-gray-800 bg-[#1A1D2E]/50' : status === 'running' ? 'border-blue-500/30 bg-blue-500/5' : 'border-gray-800/50 bg-[#151922]/50'}`}>
      <button onClick={onToggle} className="w-full flex items-center justify-between p-3 hover:bg-gray-800/30 transition-colors rounded-lg">
        <div className="flex items-center gap-3">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${status === 'completed' ? 'bg-emerald-500/20' : status === 'running' ? 'bg-blue-500/20' : 'bg-gray-800'}`}>
            {icon}
          </div>
          <span className="text-sm font-medium text-gray-200">步骤{stepNumber}: {title}</span>
        </div>
        <div className="flex items-center gap-2">
          {duration && status === 'completed' && <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{duration}s</span>}
          {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
        </div>
      </button>
      {isExpanded && <div className="px-3 pb-3 animate-in duration-200">{renderDetail()}</div>}
    </div>
  )
}

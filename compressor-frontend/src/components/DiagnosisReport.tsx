import React from 'react'
import { AlertTriangle, Check, X, BookOpen, Wrench } from 'lucide-react'
import { useDiagnosisStore } from '../store'
import { EvidenceMatrix } from './EvidenceMatrix'
import { ExpertFeedbackModule } from './ExpertFeedbackModule'

export const DiagnosisReport: React.FC = () => {
  const { diagnosisResult, intentResult } = useDiagnosisStore()
  if (!diagnosisResult) return <div className="h-full flex items-center justify-center text-gray-500"><p className="text-sm">诊断报告将在推理完成后显示</p></div>

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="bg-[#1A1D2E] border border-gray-800 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-200 mb-3">告警摘要</h3>
        {intentResult && <div className="space-y-1 text-sm">
          <p className="text-gray-400">站点: <span className="text-gray-200">{intentResult.stationName}</span></p>
          <p className="text-gray-400">设备: <span className="text-gray-200">{intentResult.compressorName}</span></p>
          <p className="text-gray-400">告警类型: <span className="text-gray-200">{intentResult.alarmTitle}</span></p>
          <p className="text-gray-400">当前值: <span className="text-gray-200">{intentResult.currentValue}{intentResult.unit}</span></p>
          <p className="text-gray-400">阈值: <span className="text-gray-200">{intentResult.threshold}{intentResult.unit}</span></p>
        </div>}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-200">🏆 根因分析排行</h3>
        {diagnosisResult.top3RootCauses.map((rc) => (
          <div key={rc.rank} className="bg-[#1A1D2E] border border-gray-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="text-xs text-gray-500">#{rc.rank}</span><h4 className="text-sm font-medium text-gray-200">{rc.cause}</h4></div>
              <span className={`text-xs px-2 py-0.5 rounded ${rc.confidence === 'high' ? 'bg-emerald-500/10 text-emerald-400' : rc.confidence === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : rc.confidence === 'low' ? 'bg-orange-500/10 text-orange-400' : 'bg-gray-700 text-gray-400'}`}>
                置信度: {rc.confidence === 'high' ? '高' : rc.confidence === 'medium' ? '中' : rc.confidence === 'low' ? '低' : '极低'} ({rc.confidenceScore}%)</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${rc.confidence === 'high' ? 'bg-emerald-500' : rc.confidence === 'medium' ? 'bg-yellow-500' : rc.confidence === 'low' ? 'bg-orange-500' : 'bg-gray-600'}`} style={{ width: `${rc.confidenceScore}%` }} /></div>
            {rc.supportingEvidence.length > 0 && <div className="space-y-1"><div className="flex items-center gap-1 text-xs text-emerald-400"><Check className="w-3.5 h-3.5" />支持证据 ({rc.supportingEvidence.length})</div><ul className="space-y-1 pl-5">{rc.supportingEvidence.map((e, i) => <li key={i} className="text-xs text-gray-400">{e}</li>)}</ul></div>}
            {rc.refutingEvidence.length > 0 && <div className="space-y-1"><div className="flex items-center gap-1 text-xs text-red-400"><X className="w-3.5 h-3.5" />反驳证据 ({rc.refutingEvidence.length})</div><ul className="space-y-1 pl-5">{rc.refutingEvidence.map((e, i) => <li key={i} className="text-xs text-gray-400">{e}</li>)}</ul></div>}
            <div className="space-y-1"><div className="flex items-center gap-1 text-xs text-blue-400"><AlertTriangle className="w-3.5 h-3.5" />第一性原理</div><p className="text-xs text-gray-400 pl-5">{rc.firstPrinciples}</p></div>
            {rc.caseEvidence && <div className="space-y-1"><div className="flex items-center gap-1 text-xs text-purple-400"><BookOpen className="w-3.5 h-3.5" />历史案例验证</div><div className="pl-5 space-y-2">{rc.caseEvidence.cases.map((c) => <div key={c.caseId} className="bg-gray-900/50 rounded-md p-2 text-xs space-y-1"><div className="flex items-center justify-between"><span className="text-gray-300">{c.caseId} | {c.device}</span><span className="text-emerald-400">相似度 {Math.round(c.similarity * 100)}%</span></div><p className="text-gray-500">处置: {c.resolution}</p><p className="text-gray-500">结果: {c.outcome}</p></div>)}</div></div>}
          </div>
        ))}
      </div>

      {diagnosisResult.excludedCauses.length > 0 && <div className="space-y-2"><h3 className="text-sm font-medium text-gray-200">❌ 已排除原因</h3><div className="space-y-1">{diagnosisResult.excludedCauses.map((ec, i) => <div key={i} className="flex items-start gap-2 text-xs text-gray-400 bg-gray-900/30 rounded-md p-2"><X className="w-3.5 h-3.5 text-gray-600 mt-0.5 flex-shrink-0" /><div><span className="text-gray-300">{ec.cause}</span><p className="text-gray-500 mt-0.5">{ec.reason}</p></div></div>)}</div></div>}

      {diagnosisResult.suggestions.length > 0 && <div className="space-y-2"><h3 className="text-sm font-medium text-gray-200">🛠️ 处理建议</h3><div className="space-y-1">{diagnosisResult.suggestions.map((s, i) => <div key={i} className="flex items-start gap-2 text-xs text-gray-300 bg-gray-900/30 rounded-md p-2"><Wrench className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" /><span>{s}</span></div>)}</div></div>}

      <EvidenceMatrix />
      <ExpertFeedbackModule />
    </div>
  )
}

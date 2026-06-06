import React from 'react'
import { Check, X } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const EvidenceMatrix: React.FC = () => {
  const { diagnosisResult } = useDiagnosisStore()
  if (!diagnosisResult) return null

  const data = diagnosisResult.top3RootCauses.map((rc) => ({
    cause: rc.cause,
    sensor: rc.confidenceScore > 70 ? { s: 'supported', t: `${rc.supportingEvidence.length}/${rc.supportingEvidence.length + rc.refutingEvidence.length}` } : rc.confidenceScore > 30 ? { s: 'partial', t: '1/3' } : { s: 'unsupported', t: '0/3' },
    logic: rc.confidenceScore > 70 ? 'supported' : rc.confidenceScore > 30 ? 'partial' : 'unsupported',
    physics: rc.confidenceScore > 70 ? 'supported' : rc.confidenceScore > 30 ? 'partial' : 'unsupported',
    history: rc.caseEvidence ? 'supported' : 'none',
    historyPct: rc.caseEvidence ? `${Math.round(rc.caseEvidence.avgSimilarity * 100)}%` : '无数据',
  }))

  const icon = (s: string) => s === 'supported' ? <Check className="w-4 h-4 text-emerald-400" /> : s === 'partial' ? <span className="text-yellow-400">⚠️</span> : s === 'unsupported' ? <X className="w-4 h-4 text-red-400" /> : <span className="text-xs text-gray-600">—</span>

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3"><span className="text-sm font-medium text-gray-300">🔬 多源证据融合矩阵</span></div>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b border-gray-800"><th className="text-left py-2 px-3 text-gray-400 font-normal">根因</th><th className="text-center py-2 px-3 text-gray-400 font-normal">传感器数据</th><th className="text-center py-2 px-3 text-gray-400 font-normal">逻辑规则</th><th className="text-center py-2 px-3 text-gray-400 font-normal">第一性原理</th><th className="text-center py-2 px-3 text-gray-400 font-normal">历史案例</th></tr></thead>
        <tbody>{data.map((r, i) => (<tr key={i} className="border-b border-gray-800/50"><td className="py-2 px-3 text-gray-300">{r.cause}</td><td className="py-2 px-3"><div className="flex items-center justify-center gap-1">{icon(r.sensor.s)}<span className="text-xs text-gray-400">{r.sensor.t}</span></div></td><td className="py-2 px-3"><div className="flex items-center justify-center">{icon(r.logic)}</div></td><td className="py-2 px-3"><div className="flex items-center justify-center">{icon(r.physics)}</div></td><td className="py-2 px-3"><div className="flex items-center justify-center gap-1">{icon(r.history)}<span className={`text-xs ${r.history === 'supported' ? 'text-emerald-400' : 'text-gray-600'}`}>{r.historyPct}</span></div></td></tr>))}</tbody>
      </table></div>
    </div>
  )
}

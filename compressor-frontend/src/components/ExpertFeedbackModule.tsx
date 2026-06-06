import React, { useState } from 'react'
import { Check, AlertTriangle, X, Send } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const ExpertFeedbackModule: React.FC = () => {
  const { diagnosisResult, sessionId, submitExpertFeedback } = useDiagnosisStore()
  const [accuracy, setAccuracy] = useState<'correct' | 'partial' | 'incorrect' | null>(null)
  const [correctedRootCause, setCorrectedRootCause] = useState('')
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  if (!diagnosisResult?.top3RootCauses.length) return null
  const top = diagnosisResult.top3RootCauses[0]

  const handleSubmit = async () => {
    if (!accuracy || !sessionId) return
    setIsSubmitting(true)
    await submitExpertFeedback({ sessionId, accuracy, correctedRootCause: accuracy !== 'correct' ? correctedRootCause : undefined, notes: notes || undefined, timestamp: new Date().toISOString() })
    setIsSubmitted(true)
    setIsSubmitting(false)
  }

  if (isSubmitted) return <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 flex items-center gap-2 text-emerald-400"><Check className="w-5 h-5" /><span className="font-medium">反馈已提交，感谢专家复核！</span></div>

  return (
    <div className="bg-[#1A1D2E] border border-gray-800 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4"><span className="text-lg">👨‍🔧</span><span className="text-sm font-medium text-gray-200">专家复核（用于AI自我进化）</span></div>
      <p className="text-sm text-gray-400 mb-4">针对AI诊断Top 1根因：<span className="text-gray-200 font-medium">{top.cause}</span></p>
      <div className="flex gap-3 mb-4">
        <button onClick={() => setAccuracy('correct')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${accuracy === 'correct' ? 'bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400' : 'bg-gray-800 border border-gray-700 text-gray-400 hover:bg-gray-700'}`}><Check className="w-4 h-4" /> 诊断准确</button>
        <button onClick={() => setAccuracy('partial')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${accuracy === 'partial' ? 'bg-yellow-500/20 border-2 border-yellow-500 text-yellow-400' : 'bg-gray-800 border border-gray-700 text-gray-400 hover:bg-gray-700'}`}><AlertTriangle className="w-4 h-4" /> 部分准确</button>
        <button onClick={() => setAccuracy('incorrect')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${accuracy === 'incorrect' ? 'bg-red-500/20 border-2 border-red-500 text-red-400' : 'bg-gray-800 border border-gray-700 text-gray-400 hover:bg-gray-700'}`}><X className="w-4 h-4" /> 诊断错误</button>
      </div>
      {(accuracy === 'partial' || accuracy === 'incorrect') && <div className="space-y-3 animate-in duration-200">
        <div><label className="flex items-center gap-2 text-sm text-gray-300 mb-2">✏️ 实际根因修正:</label><select value={correctedRootCause} onChange={(e) => setCorrectedRootCause(e.target.value)} className="w-full bg-[#151922] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500">{diagnosisResult.top3RootCauses.slice(1).map((rc) => <option key={rc.rank} value={rc.cause}>{rc.cause}</option>)}<option value="other">其他（请在补充说明中描述）</option></select></div>
        <div><label className="flex items-center gap-2 text-sm text-gray-300 mb-2">📝 补充说明:</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="描述实际故障原因和处理过程..." rows={3} className="w-full bg-[#151922] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500 resize-none" /></div>
      </div>}
      <div className="flex justify-end mt-4">
        <button onClick={handleSubmit} disabled={!accuracy || isSubmitting} className="flex items-center gap-2 px-6 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"><Send className="w-4 h-4" />{isSubmitting ? '提交中...' : '提交反馈并归档'}</button>
      </div>
    </div>
  )
}

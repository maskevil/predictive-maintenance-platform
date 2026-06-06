import React from 'react'
import { Clock } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const AlarmInputBar: React.FC = () => {
  const { alarmInput, setAlarmInput, startDiagnosis, status, toggleHistoryDrawer } =
    useDiagnosisStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (alarmInput.trim()) startDiagnosis()
  }

  return (
    <div className="bg-[#151922] border border-gray-800 rounded-lg p-4 mb-4">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <span className="text-gray-300 text-sm font-medium whitespace-nowrap">
          告警输入:
        </span>
        <input
          type="text"
          value={alarmInput}
          onChange={(e) => setAlarmInput(e.target.value)}
          placeholder="输入压缩机告警，如：XX站1#压缩机润滑油压力低低报警 0.05MPa&lt;0.1MPa"
          className="flex-1 bg-[#1A1D2E] border border-gray-700 rounded-md px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          disabled={status === 'running'}
        />
        <button
          type="submit"
          disabled={status === 'running' || !alarmInput.trim()}
          className="px-6 py-2.5 rounded-md text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-900/20"
        >
          {status === 'running' ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              诊断中...
            </span>
          ) : '开始诊断'}
        </button>
        <button
          type="button"
          onClick={() => toggleHistoryDrawer(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md text-sm text-gray-300 bg-[#1A1D2E] border border-gray-700 hover:bg-[#252a3d] hover:text-white transition-all"
        >
          <Clock className="w-4 h-4" />
          历史记录
        </button>
      </form>
    </div>
  )
}

import React, { useState } from 'react'
import { X, Search, Clock, Check, AlertTriangle } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const DiagnosisHistoryDrawer: React.FC = () => {
  const { isHistoryDrawerOpen, toggleHistoryDrawer, historyItems } = useDiagnosisStore()
  const [searchTerm, setSearchTerm] = useState('')
  if (!isHistoryDrawerOpen) return null

  const filtered = historyItems.filter((h) =>
    `${h.station}${h.device}${h.alarmTitle}${h.rootCause}`.toLowerCase().includes(searchTerm.toLowerCase()))

  const grouped = filtered.reduce((g: Record<string, typeof historyItems>, h) => {
    const d = new Date(h.timestamp).toLocaleDateString('zh-CN')
    if (!g[d]) g[d] = []
    g[d].push(h)
    return g
  }, {})

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={() => toggleHistoryDrawer(false)} />
      <div className="fixed right-0 top-0 bottom-0 w-[350px] bg-[#151922] border-l border-gray-800 z-50 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-2"><Clock className="w-5 h-5 text-gray-400" /><h3 className="text-sm font-medium text-gray-200">诊断历史</h3></div>
          <button onClick={() => toggleHistoryDrawer(false)} className="p-1 hover:bg-gray-800 rounded-md"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="搜索设备、告警关键词..." className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md pl-9 pr-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <p className="text-xs text-gray-500 mb-2">{date}</p>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="bg-[#1A1D2E] border border-gray-800 rounded-lg p-3 hover:border-gray-700 cursor-pointer">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
                        {item.status === 'verified' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : item.status === 'incorrect' ? <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> : null}
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${item.status === 'verified' ? 'bg-emerald-500/10 text-emerald-400' : item.status === 'incorrect' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                        {item.status === 'verified' ? '已确认' : item.status === 'incorrect' ? '已纠正' : '待复核'}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-200 mb-1">{item.alarmTitle}</p>
                    <div className="space-y-0.5 text-xs text-gray-400">
                      <p>站点: {item.station} | 设备: {item.device}</p>
                      <p>根因: {item.rootCause} (置信度 {item.confidence}%)</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center py-8 text-gray-500"><p className="text-sm">无匹配的历史记录</p></div>}
        </div>
      </div>
    </>
  )
}

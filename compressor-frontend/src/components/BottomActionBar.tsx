import React from 'react'
import { FileText, Download, Image, Send } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const BottomActionBar: React.FC = () => {
  const { status } = useDiagnosisStore()
  if (status !== 'completed') return null

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#151922] border-t border-gray-800 px-6 py-3 flex items-center justify-end gap-3 z-40">
      <button className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-gray-300 bg-[#1A1D2E] border border-gray-700 hover:bg-[#252a3d] transition-all">
        <FileText className="w-4 h-4" /> 完整报告</button>
      <button className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-gray-300 bg-[#1A1D2E] border border-gray-700 hover:bg-[#252a3d] transition-all">
        <Download className="w-4 h-4" /> 导出JSON</button>
      <button className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-gray-300 bg-[#1A1D2E] border border-gray-700 hover:bg-[#252a3d] transition-all">
        <Image className="w-4 h-4" /> 导出PNG</button>
      <button className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all">
        <Send className="w-4 h-4" /> 推送飞书</button>
    </div>
  )
}

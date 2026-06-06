import React from 'react'
import { Wrench } from 'lucide-react'

export const Header: React.FC = () => {
  return (
    <div className="h-12 bg-[#151922] border-b border-gray-800 flex items-center px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
          <Wrench className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">预测性维护智能诊断平台</h1>
          <p className="text-[10px] text-gray-500 leading-tight">基于本体知识图谱 + 大模型推理</p>
        </div>
      </div>
    </div>
  )
}

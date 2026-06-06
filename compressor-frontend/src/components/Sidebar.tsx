import React, { useState } from 'react'
import { LayoutDashboard, Activity, BookOpen, Gauge, Settings, ChevronLeft, ChevronRight, Wrench } from 'lucide-react'
import type { PageId } from '../CompressorDiagnosisPage'

interface Props {
  activePage: PageId
  onNavigate: (page: PageId) => void
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: '仪表盘', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'diagnosis', label: '智能诊断', icon: <Wrench className="w-5 h-5" /> },
  { id: 'analysis', label: '故障分析', icon: <Activity className="w-5 h-5" /> },
  { id: 'knowledge', label: '知识图谱', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'sensors', label: '传感器数据', icon: <Gauge className="w-5 h-5" /> },
  { id: 'settings', label: '设置', icon: <Settings className="w-5 h-5" /> },
]

export const Sidebar: React.FC<Props> = ({ activePage, onNavigate }) => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={`bg-[#151922] border-r border-gray-800 flex flex-col transition-all duration-300 flex-shrink-0 ${collapsed ? 'w-16' : 'w-[190px]'}`}>
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <button key={item.id} onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center rounded-lg px-3 py-2.5 transition-all ${activePage === item.id ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-400' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'} ${collapsed ? 'justify-center' : ''}`}>
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && <span className="ml-3 text-sm font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>
      <div className="border-t border-gray-800 p-2">
        <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center rounded-lg py-2 text-gray-500 hover:text-gray-300 hover:bg-gray-800/50 transition-all">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

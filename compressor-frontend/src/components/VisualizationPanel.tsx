import React from 'react'
import { useDiagnosisStore } from '../store'
import { OntologyGraphView } from './OntologyGraphView'
import { SensorDashboard } from './SensorDashboard'
import { FaultChainGraph } from './FaultChainGraph'
import { DiagnosisReport } from './DiagnosisReport'
import type { VizTab } from '../types'

const TABS: { id: VizTab; label: string }[] = [
  { id: 'ontology', label: '本体图谱' },
  { id: 'sensors', label: '传感器仪表盘' },
  { id: 'faultchain', label: '故障链分析' },
  { id: 'report', label: '诊断报告' },
]

export const VisualizationPanel: React.FC = () => {
  const { activeVizTab, setVizTab } = useDiagnosisStore()

  return (
    <div className="bg-[#151922] border border-gray-800 rounded-lg h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <h3 className="text-sm font-medium text-gray-300">可视化面板</h3>
      </div>
      <div className="flex border-b border-gray-800">
        {TABS.map((tab) => (
          <button key={tab.id} onClick={() => setVizTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-all relative ${activeVizTab === tab.id ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}>
            {tab.label}
            {activeVizTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-hidden">
        {activeVizTab === 'ontology' && <OntologyGraphView />}
        {activeVizTab === 'sensors' && <SensorDashboard />}
        {activeVizTab === 'faultchain' && <FaultChainGraph />}
        {activeVizTab === 'report' && <DiagnosisReport />}
      </div>
    </div>
  )
}

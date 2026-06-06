import React, { useState } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { AlarmInputBar } from './components/AlarmInputBar'
import { StepProgressPipeline } from './components/StepProgressPipeline'
import { ReasoningChainPanel } from './components/ReasoningChainPanel'
import { VisualizationPanel } from './components/VisualizationPanel'
import { DiagnosisHistoryDrawer } from './components/DiagnosisHistoryDrawer'
import { BottomActionBar } from './components/BottomActionBar'
import { FaultAnalysisPage } from './components/FaultAnalysisPage'
import { DashboardPage } from './components/DashboardPage'
import { KnowledgePage } from './components/KnowledgePage'
import { SensorDataPage } from './components/SensorDataPage'
import { SettingsPage } from './components/SettingsPage'

export type PageId = 'diagnosis' | 'dashboard' | 'analysis' | 'knowledge' | 'sensors' | 'settings'

export const CompressorDiagnosisPage: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>('diagnosis')

  return (
    <div className="h-screen flex flex-col bg-[#0F1115] text-white">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activePage={activePage} onNavigate={setActivePage} />
        <div className="flex-1 flex flex-col overflow-hidden">
          {activePage === 'diagnosis' ? (
            <div className="flex-1 overflow-auto p-4 pb-20">
              <div className="max-w-[1600px] mx-auto space-y-4">
                <AlarmInputBar />
                <StepProgressPipeline />
                <div className="flex gap-4 h-[calc(100vh-280px)]">
                  <div className="w-[40%]"><ReasoningChainPanel /></div>
                  <div className="w-[60%]"><VisualizationPanel /></div>
                </div>
              </div>
            </div>
          ) : activePage === 'analysis' ? (
            <FaultAnalysisPage />
          ) : activePage === 'dashboard' ? (
            <DashboardPage />
          ) : activePage === 'knowledge' ? (
            <KnowledgePage />
          ) : activePage === 'sensors' ? (
            <SensorDataPage />
          ) : activePage === 'settings' ? (
            <SettingsPage />
          ) : (
            <FaultAnalysisPage />
          )}
        </div>
      </div>
      <DiagnosisHistoryDrawer />
      {activePage === 'diagnosis' && <BottomActionBar />}
    </div>
  )
}

export default CompressorDiagnosisPage

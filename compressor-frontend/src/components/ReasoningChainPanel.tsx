import React, { useRef, useEffect } from 'react'
import { ReasoningStepCard } from './ReasoningStepCard'
import { useDiagnosisStore } from '../store'

const STEPS = [
  { id: 1, title: '意图解析' },
  { id: 2, title: '实体定位' },
  { id: 3, title: '逻辑匹配' },
  { id: 4, title: '关系探索' },
  { id: 5, title: '传感器数据采集' },
  { id: 6, title: '逻辑验证与第一性原理推理' },
  { id: 7, title: '诊断报告输出' },
]

export const ReasoningChainPanel: React.FC = () => {
  const { stepStatuses, stepDurations, expandedStepCards, toggleStepCard, status, currentStep } = useDiagnosisStore()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentStep > 0 && scrollRef.current) {
      const el = scrollRef.current.querySelector(`[data-step="${currentStep}"]`) as HTMLElement
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [currentStep])

  const handleToggle = (step: number) => {
    if (step === currentStep && expandedStepCards.has(step)) return
    toggleStepCard(step)
  }

  if (status === 'idle') return (
    <div className="bg-[#151922] border border-gray-800 rounded-lg p-4 h-full flex flex-col">
      <div className="mb-4"><h3 className="text-sm font-medium text-gray-300">推理链面板</h3></div>
      <div className="flex-1 flex items-center justify-center text-center text-gray-500">
        <div><p className="text-sm mb-2">输入告警信息开始诊断</p><p className="text-xs">系统将展示完整的推理逻辑链</p></div>
      </div>
    </div>
  )

  return (
    <div className="bg-[#151922] border border-gray-800 rounded-lg p-4 h-full flex flex-col">
      <div className="mb-4"><h3 className="text-sm font-medium text-gray-300">推理链面板</h3></div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-2 pr-1">
        {STEPS.map((step) => (
          <div key={step.id} data-step={step.id}>
            <ReasoningStepCard stepNumber={step.id} title={step.title}
              status={stepStatuses[step.id]} duration={stepDurations[step.id]}
              isExpanded={expandedStepCards.has(step.id)} onToggle={() => handleToggle(step.id)} />
          </div>
        ))}
      </div>
    </div>
  )
}

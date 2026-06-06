import React from 'react'
import { Check } from 'lucide-react'
import { useDiagnosisStore } from '../store'

const STEPS = [
  { id: 1, title: '意图解析', desc: 'LLM 提取告警结构化信息' },
  { id: 2, title: '实体定位', desc: '知识图谱中定位设备实体' },
  { id: 3, title: '逻辑匹配', desc: '匹配告警对应的联锁逻辑' },
  { id: 4, title: '关系探索', desc: 'N 度邻域查找关联实体' },
  { id: 5, title: '传感器采集', desc: '批量拉取传感器实时数据' },
  { id: 6, title: '推理验证', desc: '第一性原理推导 + 历史案例' },
  { id: 7, title: '诊断报告', desc: '输出根因排行与处理建议' },
]

export const StepProgressPipeline: React.FC = () => {
  const { stepStatuses, currentStep } = useDiagnosisStore()

  return (
    <div className="bg-[#151922] border border-gray-800 rounded-lg px-8 py-6">
      <div className="flex items-start">
        {STEPS.map((step, index) => {
          const status = stepStatuses[step.id]
          const isLast = index === STEPS.length - 1

          return (
            <React.Fragment key={step.id}>
              {/* 步骤 */}
              <div className="flex flex-col items-center flex-1 relative">
                {/* 图标 */}
                <div className="relative flex items-center justify-center mb-3">
                  {status === 'completed' ? (
                    <div className="w-8 h-8 rounded-full bg-[#1677ff] flex items-center justify-center shadow-[0_0_0_3px_rgba(22,119,255,0.15)]">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                  ) : status === 'running' ? (
                    <div className="w-8 h-8 rounded-full bg-[#1677ff] flex items-center justify-center shadow-[0_0_0_3px_rgba(22,119,255,0.2)]">
                      <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center border border-gray-700">
                      <span className="text-xs text-gray-500 font-medium">{step.id}</span>
                    </div>
                  )}
                </div>

                {/* 标题 */}
                <span
                  className={`text-xs font-medium mb-1 text-center ${
                    status === 'completed' || status === 'running'
                      ? 'text-white'
                      : 'text-gray-500'
                  }`}
                >
                  {step.title}
                </span>
                {/* 描述 */}
                <span className="text-[10px] text-gray-600 text-center leading-tight max-w-[80px]">
                  {step.desc}
                </span>
              </div>

              {/* 连接线 */}
              {!isLast && (
                <div className="flex items-center pt-4 -mx-1 flex-shrink-0 w-8">
                  <div className="flex-1 h-px bg-gray-800 rounded-full overflow-hidden relative">
                    <div
                      className={`absolute inset-0 rounded-full transition-all duration-700 ${
                        status === 'completed' ? 'bg-[#1677ff]' : 'bg-transparent'
                      }`}
                    />
                  </div>
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

import React from 'react'
import { Check, AlertTriangle } from 'lucide-react'
import { useDiagnosisStore } from '../store'

export const FaultChainGraph: React.FC = () => {
  const { diagnosisResult } = useDiagnosisStore()

  if (!diagnosisResult || !diagnosisResult.faultChain.length) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <p className="text-sm">暂无故障链数据</p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex flex-col items-center gap-2">
        {diagnosisResult.faultChain.map((step, index) => (
          <React.Fragment key={step.step}>
            <div
              className={`rounded-lg border-2 p-3 w-80 text-center ${
                step.status === 'confirmed'
                  ? 'border-red-500/50 bg-red-500/10'
                  : step.status === 'inferred'
                    ? 'border-yellow-500/50 bg-yellow-500/10'
                    : 'border-gray-700 bg-gray-900/30'
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-1">
                {step.status === 'confirmed' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : step.status === 'inferred' ? (
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                ) : null}
                <span className="text-sm font-medium text-gray-200">{step.from}</span>
                <span className="text-xs text-gray-500">→</span>
                <span className="text-sm font-medium text-gray-200">{step.to}</span>
              </div>
              <div className="text-xs text-gray-400">{step.evidence}</div>
              <div className="text-xs mt-1 text-gray-500">
                关系: {step.relation} |
                状态: {step.status === 'confirmed' ? '✅ 已确认' : step.status === 'inferred' ? '⚠️ 推断' : '❌ 已排除'}
              </div>
            </div>
            {index < diagnosisResult.faultChain.length - 1 && (
              <div className="flex flex-col items-center">
                <div
                  className={`w-0.5 h-6 ${
                    diagnosisResult.faultChain[index + 1].status === 'confirmed'
                      ? 'bg-red-500'
                      : 'bg-yellow-500'
                  }`}
                />
                <div className="text-xs text-gray-500 -mt-1">{diagnosisResult.faultChain[index + 1].relation}</div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { Server, Brain, Bell, Palette, Info, Save, ExternalLink } from 'lucide-react'

export const SettingsPage: React.FC = () => {
  const [config, setConfig] = useState({
    apiBase: 'http://localhost:8000/api/v1',
    apiTimeout: '5',
    llmModel: 'GPT-4o',
    confidenceThreshold: '70',
    feishuWebhook: '',
    enableNotification: true,
    enableAutoDiagnosis: true,
  })
  const [saved, setSaved] = useState(false)

  const update = (key: string, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="max-w-[800px] mx-auto space-y-4">

        {/* API 配置 */}
        <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <Server className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-medium text-gray-200">API 配置</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">后端服务地址</label>
              <input value={config.apiBase} onChange={(e) => update('apiBase', e.target.value)}
                className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">请求超时 (秒)</label>
              <select value={config.apiTimeout} onChange={(e) => update('apiTimeout', e.target.value)}
                className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500">
                {[3, 5, 10, 30, 60].map((t) => <option key={t} value={t}>{t}s</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* 诊断配置 */}
        <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-medium text-gray-200">诊断配置</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">推理大模型</label>
              <select value={config.llmModel} onChange={(e) => update('llmModel', e.target.value)}
                className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500">
                {['GPT-4o', 'GPT-4o-mini', 'Claude 3.5 Sonnet', 'DeepSeek-V4', 'Qwen-Max'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">根因置信度阈值 (%) — 低于此值的根因自动标记为"低置信度"</label>
              <div className="flex items-center gap-3">
                <input type="range" min="30" max="90" value={config.confidenceThreshold} onChange={(e) => update('confidenceThreshold', e.target.value)}
                  className="flex-1 accent-blue-500" />
                <span className="text-sm text-gray-200 font-mono w-10 text-right">{config.confidenceThreshold}%</span>
              </div>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-gray-400">自动诊断</span>
              <button onClick={() => update('enableAutoDiagnosis', !config.enableAutoDiagnosis)}
                className={`w-10 h-5 rounded-full transition-colors relative ${config.enableAutoDiagnosis ? 'bg-blue-600' : 'bg-gray-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all ${config.enableAutoDiagnosis ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* 通知配置 */}
        <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-medium text-gray-200">通知配置</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-gray-400">启用告警通知</span>
              <button onClick={() => update('enableNotification', !config.enableNotification)}
                className={`w-10 h-5 rounded-full transition-colors relative ${config.enableNotification ? 'bg-blue-600' : 'bg-gray-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all ${config.enableNotification ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">飞书 Webhook 地址</label>
              <input value={config.feishuWebhook} onChange={(e) => update('feishuWebhook', e.target.value)}
                placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/xxx"
                className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500" />
            </div>
          </div>
        </div>

        {/* 关于 */}
        <div className="bg-[#151922] border border-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-medium text-gray-200">关于</h3>
          </div>
          <div className="space-y-2 text-xs text-gray-500">
            <div className="flex justify-between py-1"><span>版本</span><span className="text-gray-400">v1.0.0</span></div>
            <div className="flex justify-between py-1"><span>前端框架</span><span className="text-gray-400">React + TypeScript + Vite</span></div>
            <div className="flex justify-between py-1"><span>图可视化引擎</span><span className="text-gray-400">AntV G6 v5</span></div>
            <div className="flex justify-between py-1"><span>后端服务</span><span className="text-gray-400">Express + SSE</span></div>
          </div>
        </div>

        {/* 保存按钮 */}
        <div className="flex justify-end">
          <button onClick={handleSave}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-medium transition-all ${
              saved ? 'bg-emerald-600 text-white' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white'
            }`}>
            {saved ? '✓ 已保存' : <><Save className="w-4 h-4" /> 保存设置</>}
          </button>
        </div>

      </div>
    </div>
  )
}

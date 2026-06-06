import React, { useEffect, useRef, useState } from 'react'
import { Graph } from '@antv/g6'
import { Search, X, ChevronRight } from 'lucide-react'

const ALL_ENTITIES = [
  { id: '1', name: '1#压缩机', type: '压缩机', function: '将天然气加压输送至下游管网', params: { 型号: 'C-401', 功率: '5500kW', 入口压力: '0.8MPa', 出口压力: '4.5MPa' }, sensors: ['aPI4X01', 'aPI4X02', 'aTTcaT4X61'], upstream: [], downstream: ['空冷器'] },
  { id: '2', name: '油箱 TK401', type: '容器', function: '储存润滑油，为油泵提供稳定的油源', params: { 容量: '500L', 液位范围: '40%~80%' }, sensors: ['aTIA4X51', 'aLIA4X51', 'aPIA4X51'], upstream: ['轴承(回油)'], downstream: ['1#油泵', '2#油泵'] },
  { id: '3', name: '1#油泵 P501', type: '动力设备', function: '将润滑油从油箱加压输送至油过滤器', params: { 类型: '齿轮泵', 出口压力: '0.4MPa', 流量: '120L/min', 电机功率: '55kW' }, sensors: ['aAI6_02'], upstream: ['油箱'], downstream: ['油过滤器'] },
  { id: '4', name: '2#油泵 P502', type: '动力设备', function: '备用油泵，与1#油泵互为备份', params: { 类型: '齿轮泵', 出口压力: '0.4MPa', 流量: '120L/min', 电机功率: '55kW' }, sensors: ['aAI6_03'], upstream: ['油箱'], downstream: ['油过滤器'] },
  { id: '5', name: '油过滤器 F701', type: '过滤设备', function: '过滤润滑油中≥10μm的颗粒杂质，防止杂质进入轴承', params: { 过滤精度: '10μm', 最大差压: '120kPa', 切换条件: '差压>120kPa持续5s' }, sensors: ['aPdIA4X52', 'aTIA4X52'], upstream: ['油泵'], downstream: ['空冷器'] },
  { id: '6', name: '空冷器 AC601', type: '冷却设备', function: '将高温润滑油冷却至适宜温度', params: { 进口温度: '≤80°C', 出口温度: '≤55°C', 风机转速: '1200~1575rpm', 振动限值: '15mm/s' }, sensors: ['aTIA0X81', 'aAI6_09', 'dVSA4X81'], upstream: ['油过滤器'], downstream: ['供油总管'] },
  { id: '7', name: '供油总管 HDR801', type: '管道', function: '将过滤冷却后的润滑油均匀分配至各轴承润滑点', params: { 正常压力: '0.08~0.25MPa', 低低报警: '0.1MPa', 联锁方式: '四取二' }, sensors: ['aPISA4X41', 'aPISA4X42', 'aPISA4X43', 'aPISA4X44'], upstream: ['空冷器'], downstream: ['轴承'] },
  { id: '8', name: '驱动端轴承', type: '轴承', function: '支撑压缩机转子，通过油膜减少摩擦', params: { 类型: '滑动轴承', 允许温度: '≤75°C', 报警温度: '70°C' }, sensors: ['aTIA4X51', 'aTTcaT4X61'], upstream: ['供油总管'], downstream: ['油箱(回油)'] },
  { id: '9', name: '非驱动端轴承', type: '轴承', function: '支撑压缩机转子，通过油膜减少摩擦', params: { 类型: '滑动轴承', 允许温度: '≤75°C', 报警温度: '70°C' }, sensors: ['aTTcaT4X62'], upstream: ['供油总管'], downstream: ['油箱(回油)'] },
]

const ALL_TYPES = ['压缩机', '容器', '动力设备', '过滤设备', '冷却设备', '管道', '轴承']

const TYPE_COLORS: Record<string, string> = {
  '压缩机': '#3B82F6', '容器': '#10B981', '动力设备': '#3B82F6', '过滤设备': '#F59E0B', '冷却设备': '#14B8A6', '管道': '#6366F1', '轴承': '#8B5CF6',
}

const GRAPH_DATA = {
  nodes: ALL_ENTITIES.map((e) => ({
    id: e.id,
    data: { label: e.name, type: e.type, entity: e },
    style: { fill: '#1e293b', stroke: TYPE_COLORS[e.type] || '#6B7280', lineWidth: 2 },
  })),
  edges: [
    { source: '2', target: '3', data: { label: '供油' }, style: { stroke: '#14B8A6', lineWidth: 2 } },
    { source: '2', target: '4', data: { label: '供油(备用)' }, style: { stroke: '#6B7280', lineWidth: 1.5, lineDash: [4, 3] } },
    { source: '3', target: '5', data: { label: '加压输出' }, style: { stroke: '#14B8A6', lineWidth: 2 } },
    { source: '5', target: '6', data: { label: '过滤后输出' }, style: { stroke: '#F59E0B', lineWidth: 2.5 } },
    { source: '6', target: '7', data: { label: '冷却后输出' }, style: { stroke: '#14B8A6', lineWidth: 2 } },
    { source: '7', target: '8', data: { label: '分配' }, style: { stroke: '#6366F1', lineWidth: 2 } },
    { source: '7', target: '9', data: { label: '分配' }, style: { stroke: '#6366F1', lineWidth: 2 } },
    { source: '8', target: '2', data: { label: '回油' }, style: { stroke: '#6B7280', lineWidth: 1.5, lineDash: [6, 4] } },
    { source: '9', target: '2', data: { label: '回油' }, style: { stroke: '#6B7280', lineWidth: 1.5, lineDash: [6, 4] } },
    { source: '1', target: '6', data: { label: '天然气流经' }, style: { stroke: '#EF4444', lineWidth: 1.5, lineDash: [6, 4] } },
  ],
}

export const KnowledgePage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<Graph | null>(null)
  const [selectedEntity, setSelectedEntity] = useState<any>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [activeTypes, setActiveTypes] = useState<Set<string>>(new Set(ALL_TYPES))
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (!containerRef.current) return
    if (graphRef.current) { graphRef.current.destroy(); graphRef.current = null }

    const graph = new Graph({
      container: containerRef.current,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      data: GRAPH_DATA,
      node: {
        type: 'rect',
        style: {
          size: [110, 50], radius: 8,
          fill: '#1A1D2E', stroke: '#374151', lineWidth: 2,
          labelText: (d: any) => d.data?.label || d.id,
          labelFill: '#D1D5DB', labelFontSize: 11,
          labelPlacement: 'center', portLinkToCenter: true,
        },
        state: {
          selected: { halo: true, haloFill: '#3B82F6', haloOpacity: 0.25, lineWidth: 3 },
          hover: { lineWidth: 3 },
        },
      },
      edge: {
        type: 'cubic',
        style: {
          stroke: '#6B7280', lineWidth: 2,
          endArrow: true, endArrowType: 'triangle', endArrowSize: 10,
          labelText: (d: any) => d.data?.label || '',
          labelFill: '#9CA3AF', labelFontSize: 10,
          labelBackground: true, labelBackgroundFill: '#151922',
          labelBackgroundRadius: 2, labelBackgroundOpacity: 0.85, labelOffsetY: -6,
        },
      },
      layout: { type: 'dagre', rankdir: 'TB', nodesep: 50, ranksep: 100 },
      behaviors: ['drag-canvas', 'zoom-canvas', 'hover-activate', { type: 'drag-element', enableTransient: false }],
      autoFit: 'view', animation: true, background: '#0F1115',
    })

    graph.on('node:click', (evt: any) => {
      const entity = ALL_ENTITIES.find((e) => e.id === evt.target.id)
      if (entity) { setSelectedEntity(entity); setShowDetail(true) }
    })
    graph.on('canvas:click', () => setShowDetail(false))
    graph.render()
    graphRef.current = graph

    const h = () => { if (containerRef.current) graph.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight) }
    window.addEventListener('resize', h)
    return () => { window.removeEventListener('resize', h); graph.destroy() }
  }, [])

  const toggleType = (t: string) => {
    const next = new Set(activeTypes)
    next.has(t) ? next.delete(t) : next.add(t)
    setActiveTypes(next)
  }

  return (
    <div className="h-full flex">
      {/* 左侧面板 */}
      <div className="w-[220px] bg-[#151922] border-r border-gray-800 flex flex-col flex-shrink-0">
        <div className="p-3 border-b border-gray-800">
          <h3 className="text-xs font-medium text-gray-400 mb-2">实体类型筛选</h3>
          <div className="space-y-1">
            {ALL_TYPES.map((t) => (
              <label key={t} className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer hover:text-white">
                <input type="checkbox" checked={activeTypes.has(t)} onChange={() => toggleType(t)}
                  className="w-3 h-3 rounded accent-blue-500" />
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: TYPE_COLORS[t] }} />
                {t}
              </label>
            ))}
          </div>
        </div>
        <div className="p-3 border-b border-gray-800">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="搜索实体..."
              className="w-full bg-[#1A1D2E] border border-gray-700 rounded-md pl-7 pr-2 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500" />
          </div>
        </div>
        <div className="p-3 border-b border-gray-800 text-xs text-gray-500">
          <div>实体: <span className="text-gray-300 font-medium">{ALL_ENTITIES.length}</span></div>
          <div>关系: <span className="text-gray-300 font-medium">{GRAPH_DATA.edges.length}</span></div>
        </div>

        {/* 实体列表 */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {ALL_ENTITIES.filter((e) => activeTypes.has(e.type)).map((e) => (
            <button key={e.id} onClick={() => { setSelectedEntity(e); setShowDetail(true) }}
              className="w-full text-left p-2 rounded-md hover:bg-[#1A1D2E] transition-colors text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: TYPE_COLORS[e.type] }} />
                <span className="text-gray-300 truncate">{e.name}</span>
              </div>
              <div className="text-gray-600 mt-0.5 pl-4">{e.type}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 中央画布 */}
      <div className="flex-1 relative">
        <div ref={containerRef} className="h-full w-full" />

        {/* 右侧属性面板 */}
        {showDetail && selectedEntity && (
          <div className="absolute right-0 top-0 bottom-0 w-[320px] bg-[#151922] border-l border-gray-800 overflow-y-auto z-10 animate-in slide-in-from-right duration-200">
            <div className="sticky top-0 bg-[#151922] border-b border-gray-800 p-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-200">实体属性</h3>
              <button onClick={() => setShowDetail(false)} className="p-1 hover:bg-gray-800 rounded">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">名称</div>
                <div className="text-sm text-gray-200 font-medium">{selectedEntity.name}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">类型</div>
                <span className="px-2 py-0.5 rounded text-xs" style={{ backgroundColor: TYPE_COLORS[selectedEntity.type] + '20', color: TYPE_COLORS[selectedEntity.type], border: '1px solid ' + TYPE_COLORS[selectedEntity.type] + '40' }}>
                  {selectedEntity.type}
                </span>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">功能描述</div>
                <div className="text-xs text-gray-400 leading-relaxed">{selectedEntity.function}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-2">技术参数</div>
                <div className="space-y-1">
                  {Object.entries(selectedEntity.params as Record<string, string>).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs py-1.5 px-2 rounded bg-[#1A1D2E]/50">
                      <span className="text-gray-500">{k}</span>
                      <span className="text-gray-300 font-mono">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-2">关联传感器</div>
                <div className="flex flex-wrap gap-1">
                  {(selectedEntity.sensors as string[]).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#1A1D2E]/50 rounded-md p-2">
                  <div className="text-xs text-gray-500 mb-1">上游</div>
                  {(selectedEntity.upstream as string[]).map((u) => (
                    <div key={u} className="text-xs text-gray-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-gray-600" />{u}</div>
                  ))}
                </div>
                <div className="bg-[#1A1D2E]/50 rounded-md p-2">
                  <div className="text-xs text-gray-500 mb-1">下游</div>
                  {(selectedEntity.downstream as string[]).map((u) => (
                    <div key={u} className="text-xs text-gray-400 flex items-center gap-1"><ChevronRight className="w-3 h-3 text-gray-600" />{u}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import React, { useEffect, useRef } from 'react'
import { Graph } from '@antv/g6'
import { useDiagnosisStore } from '../store'

const DATA = {
  nodes: [
    { id: 'compressor', data: { label: '1#压缩机\n告警源' }, style: { fill: '#7F1D1D', stroke: '#EF4444', lineWidth: 3 } },
    { id: 'tank', data: { label: '油箱 TK401' }, style: { fill: '#0F766E', stroke: '#14B8A6' } },
    { id: 'pump', data: { label: '1#油泵 P501' }, style: { fill: '#1E3A5F', stroke: '#3B82F6', shape: 'diamond' } },
    { id: 'filter', data: { label: '油过滤器 F701\n⚠ 异常' }, style: { fill: '#7F1D1D', stroke: '#EF4444', lineWidth: 3, shape: 'diamond' } },
    { id: 'cooler', data: { label: '空冷器 AC601' }, style: { fill: '#1E3A5F', stroke: '#6366F1' } },
    { id: 'manifold', data: { label: '供油总管 HDR801' }, style: { fill: '#312E81', stroke: '#6366F1' } },
    { id: 'bearing1', data: { label: '驱动端轴承' }, style: { fill: '#78350F', stroke: '#F59E0B', shape: 'ellipse' } },
    { id: 'bearing2', data: { label: '非驱动端轴承' }, style: { fill: '#78350F', stroke: '#F59E0B', shape: 'ellipse' } },
    { id: 'sPdIA', data: { label: 'aPdIA4X52\n145kPa ⚠' }, style: { fill: '#7F1D1D', stroke: '#EF4444', lineWidth: 2.5, size: 50, shape: 'hexagon' } },
    { id: 'sTIA', data: { label: 'aTIA4X51\n54°C ⚠' }, style: { fill: '#7F1D1D', stroke: '#EF4444', lineWidth: 2.5, size: 50, shape: 'hexagon' } },
    { id: 'sAPISA', data: { label: 'aPISA4X41\n0.12MPa' }, style: { fill: '#064E3B', stroke: '#10B981', size: 50, shape: 'hexagon' } },
    { id: 'sAI', data: { label: 'aAI6_02\n105A' }, style: { fill: '#064E3B', stroke: '#10B981', size: 50, shape: 'hexagon' } },
  ],
  edges: [
    { source: 'tank', target: 'pump', data: { label: '供油' }, style: { stroke: '#14B8A6', lineWidth: 2.5 } },
    { source: 'pump', target: 'filter', data: { label: '加压输出' }, style: { stroke: '#14B8A6', lineWidth: 2.5 } },
    { source: 'filter', target: 'cooler', data: { label: '过滤后输出' }, style: { stroke: '#EF4444', lineWidth: 3 } },
    { source: 'cooler', target: 'manifold', data: { label: '冷却后输出' }, style: { stroke: '#14B8A6', lineWidth: 2.5 } },
    { source: 'manifold', target: 'bearing1', data: { label: '分配' }, style: { stroke: '#3B82F6', lineWidth: 2.5 } },
    { source: 'manifold', target: 'bearing2', data: { label: '分配' }, style: { stroke: '#3B82F6', lineWidth: 2.5 } },
    { source: 'bearing1', target: 'tank', data: { label: '回油' }, style: { stroke: '#6B7280', lineWidth: 1.5, lineDash: [6, 4] } },
    { source: 'bearing2', target: 'tank', data: { label: '回油' }, style: { stroke: '#6B7280', lineWidth: 1.5, lineDash: [6, 4] } },
    { source: 'manifold', target: 'compressor', data: { label: '低低压触发' }, style: { stroke: '#EF4444', lineWidth: 3, lineDash: [8, 4] } },
    { source: 'compressor', target: 'sAPISA', data: { label: '信号源' }, style: { stroke: '#F59E0B', lineWidth: 1.5, lineDash: [4, 3] } },
    { source: 'sAPISA', target: 'manifold', data: { label: '监控' }, style: { stroke: '#10B981', lineWidth: 1.5, lineDash: [4, 3] } },
    { source: 'sPdIA', target: 'filter', data: { label: '监控' }, style: { stroke: '#EF4444', lineWidth: 2, lineDash: [4, 3] } },
    { source: 'sTIA', target: 'bearing1', data: { label: '监控' }, style: { stroke: '#EF4444', lineWidth: 2, lineDash: [4, 3] } },
    { source: 'sAI', target: 'pump', data: { label: '监控' }, style: { stroke: '#10B981', lineWidth: 1.5, lineDash: [4, 3] } },
  ],
}

export const OntologyGraphView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { selectEntity } = useDiagnosisStore()

  useEffect(() => {
    if (!containerRef.current) return

    const graph = new Graph({
      container: containerRef.current,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      data: DATA,
      node: {
        type: 'rect',
        style: {
          size: [100, 60], radius: 8,
          fill: '#1A1D2E', stroke: '#374151', lineWidth: 2,
          labelText: (d: any) => d.data?.label || d.id,
          labelFill: '#D1D5DB', labelFontSize: 12, labelPlacement: 'center',
          portLinkToCenter: true,
        },
        state: {
          selected: { halo: true, haloFill: '#3B82F6', haloOpacity: 0.3 },
          hover: { lineWidth: 3 },
        },
      },
      edge: {
        type: 'cubic',
        style: {
          stroke: '#14B8A6', lineWidth: 2,
          endArrow: true, endArrowType: 'triangle', endArrowSize: 12,
          labelText: (d: any) => d.data?.label || '',
          labelFill: '#9CA3AF', labelFontSize: 11,
          labelBackground: true, labelBackgroundFill: '#151922',
          labelBackgroundRadius: 2, labelBackgroundOpacity: 0.85, labelOffsetY: -8,
        },
      },
      layout: { type: 'dagre', rankdir: 'LR', nodesep: 60, ranksep: 150 },
      behaviors: ['drag-canvas', 'zoom-canvas', 'hover-activate'],
      autoFit: 'view', animation: true, background: '#0F1115',
    })

    graph.on('node:click', (evt: any) => selectEntity(evt.target.id))
    graph.on('canvas:click', () => selectEntity(null))
    graph.render()

    const handleResize = () => {
      if (containerRef.current) graph.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    }
    window.addEventListener('resize', handleResize)
    return () => { window.removeEventListener('resize', handleResize); graph.destroy() }
  }, [])

  return <div className="h-full w-full"><div ref={containerRef} className="h-full w-full" /></div>
}

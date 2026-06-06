# 预测性维护智能诊断平台

基于本体知识图谱 + AI大模型的压缩机预测性维护智能诊断系统。

## 功能模块

| 模块 | 说明 |
|------|------|
| 仪表盘 | 统计概览 + 子系统状态 + 最近诊断 |
| 智能诊断 | 告警输入 → 7步推理 → 知识图谱 → 诊断报告 |
| 故障分析 | 趋势图 + 故障分布 + 高频传感器排行 |
| 知识图谱 | 交互式本体图谱浏览 + 实体属性查询 |
| 传感器数据 | 30+传感器实时监控 + 子系统分类 + 阈值告警 |
| 设置 | API配置 + 模型选择 + 通知配置 |

## 项目结构

- `compressor-frontend/` — React + TypeScript + Vite + Tailwind + G6
- `compressor-backend/` — Express + CORS + SSE 流式诊断

## 快速启动

```bash
# 后端
cd compressor-backend
npm install && node server.js

# 前端
cd compressor-frontend
npm install && npm run dev
```

访问 http://localhost:5173
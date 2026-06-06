import { create } from 'zustand'
import type { DiagnosisState, DiagnosisActions, StepStatus, VizTab, ExpertFeedback } from './types'

const API_BASE = '/api/v1'
const TOTAL_STEPS = 7

const initialState: DiagnosisState = {
  sessionId: null, status: 'idle', isHistoryDrawerOpen: false, alarmInput: '', currentStep: 0,
  stepStatuses: { 1: 'pending', 2: 'pending', 3: 'pending', 4: 'pending', 5: 'pending', 6: 'pending', 7: 'pending' },
  stepDurations: {},
  intentResult: null, entityResult: null, logicResult: null, relationshipResult: null, sensorDataResult: null, diagnosisResult: null,
  activeVizTab: 'ontology', selectedEntityId: null, selectedRootCause: null, expandedStepCards: new Set<number>(),
  historyItems: [], isLoading: false,
}

const STEP_RESULT_KEYS: Record<number, string> = {
  1: 'intentResult', 2: 'entityResult', 3: 'logicResult', 4: 'relationshipResult', 5: 'sensorDataResult', 6: 'diagnosisResult',
}

const VIZ_TAB_MAP: Record<number, VizTab> = {
  1: 'ontology', 2: 'ontology', 3: 'ontology', 4: 'ontology', 5: 'sensors', 6: 'faultchain', 7: 'report',
}

export const useDiagnosisStore = create<DiagnosisState & DiagnosisActions & { _abortController: AbortController | null; _historyLoaded: boolean }>((set, get) => ({
  ...initialState,
  _abortController: null,
  _historyLoaded: false,

  setAlarmInput: (input: string) => set({ alarmInput: input }),

  startDiagnosis: async () => {
    const { alarmInput, _abortController: prev } = get()
    if (!alarmInput.trim()) return
    if (prev) { prev.abort(); console.log('[Diagnosis] Aborted previous') }

    const abortController = new AbortController()
    set({ _abortController: abortController, status: 'running', currentStep: 0, isLoading: true,
      stepStatuses: { 1: 'pending', 2: 'pending', 3: 'pending', 4: 'pending', 5: 'pending', 6: 'pending', 7: 'pending' },
      stepDurations: {}, intentResult: null, entityResult: null, logicResult: null,
      relationshipResult: null, sensorDataResult: null, diagnosisResult: null, expandedStepCards: new Set() })

    try {
      const response = await fetch(`${API_BASE}/compressor/diagnose`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alarmText: alarmInput }), signal: abortController.signal,
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No body')

      const decoder = new TextDecoder()
      let buffer = ''
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const rawLines = buffer.split(/\r?\n/)
          buffer = rawLines.pop() || ''
          let eventType = ''
          const dataLines: string[] = []
          for (const line of rawLines) {
            if (line === '') {
              if (dataLines.length > 0) {
                try { handleSSEEvent(eventType || 'message', JSON.parse(dataLines.join('\n')), set, get) }
                catch (e) { console.warn('SSE parse:', e) }
              }
              eventType = ''; dataLines.length = 0
            } else if (line.startsWith('event: ')) eventType = line.slice(7).trim()
            else if (line.startsWith('data: ')) dataLines.push(line.slice(6))
          }
        }
      } finally { try { reader.cancel(); abortController.abort() } catch { /* ignore */ } }
    } catch (err: any) {
      if (err.name === 'AbortError') return
      console.error('Diagnosis error:', err)
      set({ status: 'error', isLoading: false })
    }
  },

  updateStepStatus: (step: number, status: StepStatus) => set((s) => ({ stepStatuses: { ...s.stepStatuses, [step]: status } })),
  setStepDuration: (step: number, duration: number) => set((s) => ({ stepDurations: { ...s.stepDurations, [step]: duration } })),
  setStepResult: (step: number, result: unknown) => set((s) => {
    const key = STEP_RESULT_KEYS[step]; if (!key) return s; return { [key]: result }
  }),
  toggleStepCard: (step: number) => set((s) => {
    const ns = new Set(s.expandedStepCards); ns.has(step) ? ns.delete(step) : ns.add(step); return { expandedStepCards: ns }
  }),
  setVizTab: (tab: VizTab) => set({ activeVizTab: tab }),
  selectEntity: (id: string | null) => set({ selectedEntityId: id }),
  selectRootCause: (rank: number | null) => set({ selectedRootCause: rank }),

  toggleHistoryDrawer: (open: boolean) => {
    set({ isHistoryDrawerOpen: open })
    const s = get()
    if (open && !s._historyLoaded) { set({ _historyLoaded: true }); s.fetchHistory() }
  },

  submitExpertFeedback: async (feedback: ExpertFeedback) => {
    const s = get()
    try {
      const r = await fetch(`${API_BASE}/compressor/history`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: feedback.sessionId, accuracy: feedback.accuracy, correctedRootCause: feedback.correctedRootCause, notes: feedback.notes, intent: s.intentResult, diagnosis: s.diagnosisResult }),
      })
      if (r.ok) {
        const j = await r.json()
        if (j.data) set((prev) => ({ historyItems: [j.data, ...prev.historyItems] }))
        return
      }
    } catch { /* ignore */ }
    const { intentResult: ir, diagnosisResult: dr } = s
    set((prev) => ({ historyItems: [{ id: feedback.sessionId, timestamp: new Date().toISOString(), station: ir?.stationName || '', device: ir?.compressorName || '', alarmTitle: ir?.alarmTitle || '', rootCause: feedback.correctedRootCause || dr?.top3RootCauses?.[0]?.cause || '', confidence: dr?.top3RootCauses?.[0]?.confidenceScore || 0, status: feedback.accuracy === 'correct' ? 'verified' : 'incorrect', expertFeedback: feedback }, ...prev.historyItems] }))
  },

  fetchHistory: async () => {
    try {
      const r = await fetch(`${API_BASE}/compressor/history`)
      if (r.ok) { const j = await r.json(); if (Array.isArray(j.data)) set({ historyItems: j.data }) }
    } catch { /* ignore */ }
  },

  resetDiagnosis: () => {
    const { _abortController: prev } = get()
    if (prev) { prev.abort(); set({ _abortController: null }) }
    set({ ...initialState, historyItems: get().historyItems, _historyLoaded: get()._historyLoaded })
  },
}))

function handleSSEEvent(et: string, data: any, set: any, get: any) {
  const s = get(); const step = data.step as number
  switch (et) {
    case 'step_start': {
      const nc = new Set(s.expandedStepCards); nc.add(step); if (step > 1) nc.delete(step - 1)
      set({ currentStep: step, stepStatuses: { ...s.stepStatuses, [step]: 'running' }, expandedStepCards: nc })
      break
    }
    case 'step_result': {
      const key = STEP_RESULT_KEYS[step]
      const u: any = {}; if (key) u[key] = data.result; if (VIZ_TAB_MAP[step]) u.activeVizTab = VIZ_TAB_MAP[step]; set(u)
      break
    }
    case 'step_complete': {
      const ns = { ...s.stepStatuses, [step]: 'completed' }; const nx = step + 1
      if (nx <= TOTAL_STEPS) ns[nx] = 'running'
      set({ stepStatuses: ns, stepDurations: { ...s.stepDurations, [step]: data.duration }, currentStep: nx <= TOTAL_STEPS ? nx : step })
      break
    }
    case 'complete': set({ status: 'completed', currentStep: TOTAL_STEPS, isLoading: false, activeVizTab: 'report' }); break
  }
}

export interface ParsedIntent {
  stationName: string
  compressorName: string
  alarmTitle: string
  currentValue: number
  unit: string
  threshold: number
  alarmLevel: 'critical' | 'warning' | 'info'
}

export interface EntityInfo {
  entityInstanceId: string
  name: string
  type: string
  station: string
  properties: Record<string, any>
}

export interface LogicMatchResult {
  matched: boolean
  logicTitle: string
  entityInstanceId: string
  logicContent: string
}

export interface SensorInfo {
  sensorId: string
  sensorName: string
  entityType: string
  entityInstanceId: string
  alarmHigh?: number
  tripHigh?: number
  alarmLow?: number
  tripLow?: number
  maxRange?: number
  minRange?: number
  unit?: string
}

export interface SensorDataPoint {
  timestamp: string
  value: number
}

export interface SensorData {
  sensorId: string
  sensorName: string
  currentValue: number
  unit: string
  status: 'normal' | 'alarm' | 'critical' | 'missing'
  trend: 'stable' | 'rising' | 'falling' | 'fluctuating'
  dataPoints: SensorDataPoint[]
  threshold?: number
}

export interface FaultChainStep {
  step: number
  from: string
  to: string
  relation: string
  evidence: string
  status: 'confirmed' | 'inferred' | 'excluded'
}

export interface RootCause {
  rank: number
  cause: string
  confidence: 'high' | 'medium' | 'low' | 'very_low'
  confidenceScore: number
  supportingEvidence: string[]
  refutingEvidence: string[]
  firstPrinciples: string
  caseEvidence?: {
    matchCount: number
    avgSimilarity: number
    cases: Array<{
      caseId: string
      device: string
      date: string
      similarity: number
      sensorPattern: string
      resolution: string
      outcome: string
      alignment: string
    }>
  }
}

export interface DiagnosisOutput {
  matchStatus: 'matched' | 'mismatch'
  anomalyDescription?: string
  faultChain: FaultChainStep[]
  top3RootCauses: RootCause[]
  excludedCauses: Array<{ cause: string; reason: string }>
  suggestions: string[]
}

export interface ExpertFeedback {
  sessionId: string
  accuracy: 'correct' | 'partial' | 'incorrect'
  correctedRootCause?: string
  notes?: string
  timestamp: string
}

export interface HistoryItem {
  id: string
  timestamp: string
  station: string
  device: string
  alarmTitle: string
  rootCause: string
  confidence: number
  status: 'verified' | 'pending' | 'incorrect'
  expertFeedback?: ExpertFeedback
}

export type StepStatus = 'pending' | 'running' | 'completed' | 'error'

export type VizTab = 'ontology' | 'sensors' | 'faultchain' | 'report'

export interface DiagnosisState {
  sessionId: string | null
  status: 'idle' | 'running' | 'completed' | 'error'
  isHistoryDrawerOpen: boolean
  alarmInput: string
  currentStep: number
  stepStatuses: Record<number, StepStatus>
  stepDurations: Record<number, number>
  intentResult: ParsedIntent | null
  entityResult: EntityInfo | null
  logicResult: LogicMatchResult | null
  relationshipResult: any | null
  sensorDataResult: SensorData[] | null
  diagnosisResult: DiagnosisOutput | null
  activeVizTab: VizTab
  selectedEntityId: string | null
  selectedRootCause: number | null
  expandedStepCards: Set<number>
  historyItems: HistoryItem[]
  isLoading: boolean
}

export interface DiagnosisActions {
  setAlarmInput: (input: string) => void
  startDiagnosis: () => Promise<void>
  updateStepStatus: (step: number, status: StepStatus) => void
  setStepDuration: (step: number, duration: number) => void
  setStepResult: (step: number, result: any) => void
  toggleStepCard: (step: number) => void
  setVizTab: (tab: VizTab) => void
  selectEntity: (id: string | null) => void
  selectRootCause: (rank: number | null) => void
  toggleHistoryDrawer: (open: boolean) => void
  submitExpertFeedback: (feedback: ExpertFeedback) => Promise<void>
  resetDiagnosis: () => void
}

export type DomainId = 'theory' | 'treatment' | 'assessment' | 'ethics' | 'research' | 'admin'

export interface Question {
  id: string
  domain: DomainId
  subtopic?: string
  stem: string
  options: string[]
  /** index into options */
  answer: number
  rationale: string
  difficulty?: 1 | 2 | 3
  /** true only for the built-in samples shipped with the code */
  sample?: boolean
}

export interface Flashcard {
  id: string
  domain: DomainId
  front: string
  back: string
  sample?: boolean
}

export interface Attempt {
  qid: string
  correct: boolean
  at: number
  mode: 'practice' | 'diagnostic' | 'exam' | 'review'
}

export interface CardState {
  box: number // 1..5 (Leitner)
  due: number // epoch ms
}

export interface ExamResult {
  id: string
  finishedAt: number
  total: number
  correct: number
  byDomain: Record<DomainId, { total: number; correct: number }>
  minutesUsed: number
}

export interface ExamSession {
  id: string
  qids: string[]
  answers: Record<string, number>
  flagged: string[]
  startedAt: number
  durationMin: number
  current: number
}

export interface Progress {
  attempts: Attempt[]
  /** missed items: number of consecutive correct answers since last miss */
  review: Record<string, number>
  cards: Record<string, CardState>
  exams: ExamResult[]
  activeExam?: ExamSession
  diagnosticDone?: boolean
  streakDays: string[] // YYYY-MM-DD
  updatedAt: number
}

export interface Access {
  email: string
  product: string
  starts_at: string
  expires_at: string
}

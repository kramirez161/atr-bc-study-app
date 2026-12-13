import type { DomainId } from '../lib/types'

/** ATCBE content outline weights (ATCBE Preparation Guide, rev. Sept 2025). */
export const DOMAINS: { id: DomainId; name: string; short: string; weight: number }[] = [
  { id: 'treatment', name: 'Facilitate Treatment', short: 'Treatment', weight: 0.3 },
  { id: 'ethics', name: 'Professional Practice and Ethical Responsibilities', short: 'Ethics', weight: 0.25 },
  { id: 'assessment', name: 'Administer and Evaluate Art Therapy and Art-Based Assessments', short: 'Assessments', weight: 0.15 },
  { id: 'theory', name: 'Theoretical Approaches', short: 'Theory', weight: 0.1 },
  { id: 'research', name: 'Professional Development and Research', short: 'Research', weight: 0.1 },
  { id: 'admin', name: 'Administrative Functions and Program Management', short: 'Administration', weight: 0.1 },
]

export const domainName = (id: DomainId) => DOMAINS.find((d) => d.id === id)?.name ?? id
export const domainShort = (id: DomainId) => DOMAINS.find((d) => d.id === id)?.short ?? id

export const EXAM = { questions: 175, minutes: 210 }
export const DIAGNOSTIC_SIZE = 30

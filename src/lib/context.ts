import { createContext, useContext } from 'react'
import type { AuthState } from './auth'
import type { Content } from './content'

export interface Ctx {
  auth: AuthState & { refresh: () => void }
  content: Content
}

export const AppCtx = createContext<Ctx | null>(null)
export function useApp(): Ctx {
  const c = useContext(AppCtx)
  if (!c) throw new Error('AppCtx missing')
  return c
}

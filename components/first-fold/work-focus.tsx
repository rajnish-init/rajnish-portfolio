'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

type WorkFocus = { activeWork: string; setActiveWork: (slug: string) => void }

const WorkFocusContext = createContext<WorkFocus | null>(null)

// Shares the selected piece of work between the showcase and the capability map.
export function WorkFocusProvider({ initial, children }: { initial: string; children: ReactNode }) {
  const [activeWork, setActiveWork] = useState(initial)
  return <WorkFocusContext value={{ activeWork, setActiveWork }}>{children}</WorkFocusContext>
}

export function useWorkFocus() {
  const context = useContext(WorkFocusContext)
  if (!context) throw new Error('useWorkFocus must be used inside WorkFocusProvider')
  return context
}

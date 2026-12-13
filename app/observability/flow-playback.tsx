'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { Play, Pause } from 'lucide-react'
import styles from './platform-map.module.css'
import type { ReactNode, RefObject } from 'react'

export type Signal = 'metrics' | 'logs' | 'traces'
type Cue = { selected: Signal | null; fromRule: boolean }
const initialCue: Cue = { selected: null, fromRule: false }

const FlowPlaybackContext = createContext({
  cue: initialCue,
  select: (_signal: Signal | null, _fromRule = false) => {},
  playing: true,
  revealMotion: false,
  pageVisible: true,
  toggle: () => {},
})

export function FlowPlayback({ children }: { children: ReactNode }) {
  const [cue, setCue] = useState(initialCue)
  const [override, setOverride] = useState<boolean | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const playing = override ?? !reducedMotion

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(media.matches)
    const updateVisibility = () => setPageVisible(!document.hidden)
    updateMotion()
    updateVisibility()
    media.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      media.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  return (
    <FlowPlaybackContext.Provider value={{
      cue,
      select: (selected, fromRule = false) => setCue({ selected, fromRule }),
      playing,
      revealMotion: override !== null,
      pageVisible,
      toggle: () => setOverride(!playing),
    }}>
      {children}
    </FlowPlaybackContext.Provider>
  )
}

export function PlaybackButton({ compact = false }: { compact?: boolean }) {
  const { playing, toggle } = useContext(FlowPlaybackContext)
  const label = playing ? 'Pause all flows' : 'Play all flows'
  return (
    <button type="button" className={styles.control} onClick={toggle}
      aria-label={compact ? label : undefined} title={compact ? label : undefined}>
      {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
      {!compact && (playing ? 'Pause flow' : 'Play flow')}
    </button>
  )
}

export function useFlowPlayback(ref: RefObject<Element | null>) {
  const { cue, select, playing, revealMotion, pageVisible, toggle } = useContext(FlowPlaybackContext)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setOnScreen(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return { cue, select, playing, running: playing && pageVisible && onScreen, revealMotion, toggle }
}

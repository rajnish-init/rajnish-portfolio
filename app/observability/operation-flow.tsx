'use client'

import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { useFlowPlayback } from './flow-playback'
import styles from './platform-map.module.css'

export default function OperationFlow({
  items, label, alert = false, offset = 0,
}: {
  items: readonly { name: string; role?: string }[]
  label: string
  alert?: boolean
  offset?: number
}) {
  const ref = useRef<HTMLOListElement>(null)
  const { cue, select, running, revealMotion } = useFlowPlayback(ref)

  return (
    <ol ref={ref} className={styles.flow} aria-label={label} data-running={running}
      data-motion={revealMotion ? 'manual' : 'system'} data-tone={alert ? 'alert' : 'deployment'}>
      {items.map(({ name, role }, index) => {
        const arrival = offset + index * 1.15
        const timing = { '--arrival': arrival + 's', '--depart': arrival - .37 + 's' } as CSSProperties

        return (
          <li key={name} style={alert ? undefined : timing}>
            {index > 0 && (
              <span className={styles.arrow} aria-hidden="true">
                <ArrowRight size={15} />
                {!alert && <span className={styles.hopPacket} />}
              </span>
            )}
            <span className={styles.flowStep} data-alert-step={alert ? index : undefined}>
              {role && <small>{role}</small>}
              {alert && index === 0 ? (
                <span className={styles.ruleButtons}>
                  {(['metrics', 'logs'] as const).map(signal => {
                    const store = signal === 'metrics' ? 'Mimir' : 'Loki'
                    return (
                      <button key={signal} type="button" data-rule-source={signal}
                        aria-label={'Replay ' + store + ' alert'} aria-pressed={cue.selected === signal}
                        onClick={() => select(signal, true)}>
                        <Play size={10} aria-hidden="true" />{store}
                      </button>
                    )
                  })}
                </span>
              ) : <span>{name}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

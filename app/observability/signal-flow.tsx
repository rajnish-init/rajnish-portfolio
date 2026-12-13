'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useFlowPlayback, type Signal } from './flow-playback'
import styles from './platform-map.module.css'

const signals: readonly Signal[] = ['metrics', 'logs', 'traces']

// The bevel is traced in the coordinate system of the Alloy artwork.
export const coreBevel = 'M302 28Q307 25 312 28L581 177Q587 180 587 187L586 488Q586 495 580 498L310 660Q306 663 301 660L30 497Q25 494 25 487L26 187Q26 180 32 177Z'
const intake = 1.05
const forward = 1.58
const delivery = 2.93
const queryStart = delivery + .32
const queryEnd = queryStart + 1.35
const responseStart = queryEnd + .26
const responseEnd = responseStart + 1.35
const alertFire = delivery + .14
const rulerArrival = alertFire + 1.12
const alertHop = .85
const teamsArrival = rulerArrival + 4 * alertHop
const slot = Math.max(responseEnd, teamsArrival) + .9

type Point = readonly [number, number]
type Box = { x: number; y: number; w: number; h: number }

function distance(points: readonly Point[]) {
  return points.slice(1).reduce((length, [x, y], index) =>
    length + Math.hypot(x - points[index][0], y - points[index][1]), 0)
}

// Both directions terminate on the real card edges, including after a mobile reflow.
function exchangePath(store: Box, grafana: Box, board: Box, narrow: boolean, reply: boolean) {
  let points: Point[]
  if (narrow) {
    const offset = reply ? 4 : -4
    const startX = grafana.x + grafana.w / 2 + offset
    const storeX = store.x + store.w / 2 + offset
    const storeBottom = store.y + store.h
    const railY = (storeBottom + grafana.y) / 2 + offset
    points = [[startX, grafana.y], [startX, railY], [storeX, railY], [storeX, storeBottom]]
  } else {
    const startX = grafana.x + grafana.w
    const startY = grafana.y + grafana.h * (reply ? .72 : .5)
    const storeY = store.y + store.h * (reply ? .87 : .71)
    const railY = board.y + board.h * (reply ? .978 : .922)
    const branchX = store.x - (reply ? 11 : 23)
    points = [[startX, startY], [startX + board.w * .052, startY],
      [startX + board.w * .099, railY], [branchX - 24, railY],
      [branchX, railY - 19], [branchX, storeY], [store.x, storeY]]
  }
  return 'M' + (reply ? points.reverse() : points).join(' L')
}

// Take the outside gutter past GitOps, then enter the alert row at the ruler.
function alertRoutes(store: Box, steps: Box[], edgeX: number, sectionTop: number, narrowBoard: boolean) {
  const ruler = steps[0]
  const horizontal = steps[1].x > ruler.x + ruler.w / 2
  const sourceX = store.x + store.w * .76
  const sourceY = store.y + store.h * .4
  const incoming: Point[] = narrowBoard
    ? [[sourceX, store.y], [sourceX, store.y - 6], [edgeX, store.y - 6]]
    : [[store.x + store.w, sourceY], [edgeX, sourceY]]
  // On stacked layouts, approach from the side below the section heading.
  if (horizontal && ruler.y - sectionTop < 40) {
    const entryX = ruler.x + ruler.w / 2
    incoming.push([edgeX, sectionTop], [entryX, sectionTop], [entryX, ruler.y])
  } else if (horizontal) {
    const rail = ruler.y - 5
    incoming.push([edgeX, rail], [ruler.x + ruler.w / 2, rail], [ruler.x + ruler.w / 2, ruler.y])
  } else {
    const entryY = ruler.y + ruler.h / 2
    incoming.push([edgeX, entryY], [ruler.x + ruler.w, entryY])
  }
  return steps.map((step, index) => {
    let points = incoming
    if (index > 0) {
      const prev = steps[index - 1]
      points = horizontal ? [
        [prev.x + prev.w, prev.y + prev.h / 2], [step.x, step.y + step.h / 2],
      ] : [
        [prev.x + 24, prev.y + prev.h], [step.x + 24, step.y],
      ]
    }
    return { step, path: 'M' + points.join(' L'), arrival: rulerArrival + index * alertHop }
  })
}

function readGeometry(layer: SVGSVGElement, map: Element) {
  const origin = layer.getBoundingClientRect()
  function bounds(node: Element): Box {
    const { left, top, width, height } = node.getBoundingClientRect()
    return { x: left - origin.left, y: top - origin.top, w: width, h: height }
  }
  const box = (selector: string) => bounds(map.querySelector(selector)!)
  const area = box('[data-board]')
  const steps = Array.from(map.querySelectorAll('[data-alert-step]'), bounds)
  const sectionTop = box('[aria-labelledby="alerts-title"]').y + 1
  const aks = box('[data-node="aks"]')
  const core = box('[data-node="alloy"]')
  const grafana = box('[data-node="grafana"]')
  const stores = signals.map(signal => box('[data-signal="' + signal + '"]'))
  const narrow = aks.y + aks.h <= core.y
  const coreX = core.x + core.w * 307 / 620
  const coreY = core.y + core.h * .47
  const inlet: Point = narrow ? [coreX, core.y + core.h * 27 / 711] : [core.x + core.w * 25 / 620, coreY]
  const outlet: Point = narrow ? [coreX, core.y + core.h * 660 / 711] : [core.x + core.w * 587 / 620, coreY]
  const source: Point = narrow ? [aks.x + aks.w / 2, aks.y + aks.h] : [aks.x + aks.w, aks.y + aks.h / 2]
  const gap = inlet[0] - source[0]
  const incoming: Point[] = narrow ? [source, inlet] : [
    source, [source[0] + gap * .32, source[1]], [inlet[0] - gap * .18, inlet[1]], inlet,
  ]
  const incomingLength = distance(incoming)
  const throughCore = incomingLength + distance([inlet, outlet])
  const routes = stores.map((store, i) => {
    const port: Point = narrow ? [store.x + store.w / 2, store.y] : [store.x, store.y + store.h * .45]
    const junction = narrow ? port[1] - 13 : outlet[0] + (port[0] - outlet[0]) * .72
    const outgoing: Point[] = narrow ? [
      outlet, [outlet[0], junction], [port[0], junction], port,
    ] : [
      outlet, [outlet[0] + (junction - outlet[0]) * .36, outlet[1]],
      [junction - 12, outlet[1] - 22], [junction, outlet[1] - 22], [junction, port[1]], port,
    ]
    const length = throughCore + distance(outgoing)
    return {
      alert: signals[i] === 'traces' ? null : {
        source: box('[data-rule-source="' + signals[i] + '"]'),
        hops: alertRoutes(store, steps, origin.width + 8, sectionTop, narrow),
      },
      query: exchangePath(store, grafana, area, narrow, false),
      response: exchangePath(store, grafana, area, narrow, true),
      store, outgoing: outgoing.join(' '), path: 'M' + [...incoming, ...outgoing].join(' L'),
      keyPoints: [0, incomingLength / length, throughCore / length, 1, 1].join(';'),
    }
  })
  return { core, grafana, incoming: incoming.join(' '), routes }
}

type Geometry = ReturnType<typeof readGeometry>

function OpacityEnvelope({ times, values, period, begin }: {
  times: number[]; values: string; period: number; begin: string
}) {
  return <animate attributeName="opacity" values={values}
    keyTimes={times.map(time => time / period).join(';')} begin={begin} dur={period + 's'} repeatCount="indefinite" />
}

function ExchangePacket({ path, start, end, period, begin, alert = false }: {
  path: string; start: number; end: number; period: number; begin: string; alert?: boolean
}) {
  return (
    <g className={styles.writePacket} opacity="0">
      <circle r="7.5" opacity=".26" />
      {alert ? <polygon points="0,-5 5,0 0,5 -5,0" /> : <circle r="3.6" />}
      <circle r="1.5" fill="white" />
      <animateMotion path={path} calcMode="linear" keyPoints="0;0;1;1"
        keyTimes={[0, start / period, end / period, 1].join(';')}
        begin={begin} dur={period + 's'} repeatCount="indefinite" />
      <OpacityEnvelope times={[0, start, start + .07, end, end + .09, period]}
        values="0;0;1;1;0;0" period={period} begin={begin} />
    </g>
  )
}

export default function SignalFlow() {
  const ref = useRef<SVGSVGElement>(null)
  const { cue, running, revealMotion } = useFlowPlayback(ref)
  const { selected } = cue
  const [geometry, setGeometry] = useState<Geometry | null>(null)

  useLayoutEffect(() => {
    const layer = ref.current!
    const map = layer.parentElement!
    const measure = () => setGeometry(readGeometry(layer, map))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(map)
    map.querySelectorAll('[data-board], [data-node], [data-signal], [data-alert-step], [data-rule-source], section').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const svg = ref.current!
    if (running) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [running])

  useLayoutEffect(() => { ref.current!.setCurrentTime(cue.fromRule ? delivery : 0) }, [cue])

  return (
    <svg ref={ref} className={styles.signalLayer} data-motion={revealMotion ? 'manual' : 'system'} aria-hidden="true" focusable="false">
      {geometry && <>
        <defs>
          {(['write', 'query', 'response'] as const).map(kind => (
            <marker key={kind} id={kind + '-arrow'} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="m1 1 5 3-5 3" className={styles[kind + 'Track']} fill="none" strokeWidth="1.4" />
            </marker>
          ))}
        </defs>
        <g className={styles.tracks}>
          <polyline points={geometry.incoming} className={styles.writeTrack} markerEnd="url(#write-arrow)" />
          {geometry.routes.map((route, i) => (
            <g key={signals[i]} opacity={selected && selected !== signals[i] ? .2 : 1}>
              <polyline points={route.outgoing} className={styles.writeTrack} markerEnd="url(#write-arrow)" />
              <path d={route.query} className={styles.queryTrack} markerEnd="url(#query-arrow)" />
              <path d={route.response} className={styles.responseTrack} markerEnd="url(#response-arrow)" />
            </g>
          ))}
        </g>
        {geometry.routes.map(({ store, path, keyPoints, query, response, alert }, i) => {
          const signal = signals[i]
          if (selected && selected !== signal) return null
          const period = selected ? slot : slot * signals.length
          const begin = (selected ? 0 : -(signals.length - i) * slot) + 's'
          const { core, grafana } = geometry
          return (
            <g key={signal} data-write-to={signal} className={styles.journey}>
              <rect x={store.x} y={store.y} width={store.w} height={store.h} rx="10" opacity="0">
                <OpacityEnvelope times={[0, .15, responseEnd + .25, responseEnd + .67, period]}
                  values="0;.32;.32;0;0" period={period} begin={begin} />
              </rect>
              <g opacity="0" data-alloy-receipt={signal}>
                <path d={coreBevel} transform={`translate(${core.x} ${core.y}) scale(${core.w / 620} ${core.h / 711})`}
                  vectorEffect="non-scaling-stroke" />
                <OpacityEnvelope times={[0, intake - .04, intake + .025, forward, forward + .3, period]}
                  values="0;0;1;.85;0;0" period={period} begin={begin} />
              </g>
              <g opacity="0" data-store-receipt={signal}>
                <rect x={store.x} y={store.y} width={store.w} height={store.h} rx="10" />
                <OpacityEnvelope times={[0, delivery - .04, delivery + .025, delivery + .14, delivery + .53, period]}
                  values="0;0;1;.85;0;0" period={period} begin={begin} />
              </g>
              <g className={styles.writePacket} opacity="0">
                <circle r="8" opacity=".25" /><circle r="4" /><circle r="1.7" fill="white" />
                <animateMotion path={path} calcMode="linear" keyPoints={keyPoints}
                  keyTimes={[0, intake / period, forward / period, delivery / period, 1].join(';')}
                  begin={begin} dur={period + 's'} repeatCount="indefinite" />
                <OpacityEnvelope times={[0, .08, intake, intake + .04, forward - .04, forward, delivery, delivery + .06, period]}
                  values="0;1;1;0;0;1;1;0;0" period={period} begin={begin} />
              </g>
              <g data-query-to={signal} className={styles.queryPacket}>
                <ExchangePacket path={query} start={queryStart} end={queryEnd} period={period} begin={begin} />
              </g>
              <g data-response-from={signal} className={styles.responsePacket}>
                <ExchangePacket path={response} start={responseStart} end={responseEnd} period={period} begin={begin} />
              </g>
              <g data-response-glow={signal} className={styles.responsePacket} opacity="0">
                <rect x={grafana.x} y={grafana.y} width={grafana.w} height={grafana.h} rx="10" />
                <OpacityEnvelope times={[0, responseEnd - .025, responseEnd + .03, responseEnd + .25, responseEnd + .67, period]}
                  values="0;0;1;.88;0;0" period={period} begin={begin} />
              </g>
              {alert && (
                <g className={styles.alertPacket} data-alert-from={signal}>
                  <rect x={alert.source.x} y={alert.source.y} width={alert.source.w} height={alert.source.h} rx="4" opacity="0">
                    <OpacityEnvelope times={[0, alertFire, alertFire + .1, teamsArrival + .45, teamsArrival + .75, period]}
                      values="0;0;.85;.85;0;0" period={period} begin={begin} />
                  </rect>
                  {alert.hops.map(({ step, path, arrival }, index) => {
                    const start = index === 0 ? alertFire : arrival - .42
                    return (
                      <g key={index} data-alert-hop={index}>
                        <path d={path} className={styles.alertWire} opacity="0">
                          <OpacityEnvelope times={[0, start - .06, start, arrival + .06, arrival + .32, period]}
                            values="0;0;.65;.65;0;0" period={period} begin={begin} />
                        </path>
                        <ExchangePacket alert path={path} start={start} end={arrival} period={period} begin={begin} />
                        <g data-alert-arrival={index} opacity="0">
                          <rect x={step.x} y={step.y} width={step.w} height={step.h} rx="5" />
                          <OpacityEnvelope times={[0, arrival - .025, arrival + .035, arrival + .28, arrival + .7, period]}
                            values="0;0;1;.75;0;0" period={period} begin={begin} />
                        </g>
                      </g>
                    )
                  })}
                </g>
              )}
            </g>
          )
        })}
      </>}
    </svg>
  )
}

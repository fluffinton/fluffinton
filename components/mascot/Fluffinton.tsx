'use client'

import { useId, useRef, type HTMLAttributes, type RefObject } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { EXPRESSIONS, type Expression } from './expressions'
import { Hearts, Zzz, pivot } from './parts'
import { POSES, type Pose } from './poses'
import { useMascotLife, type MascotControls, type MotionMode } from './useMascotLife'

export type FluffintonProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'onClick'> & {
  pose: Pose
  /** Defaults to the pose's own (content when asleep, yawning mid-stretch, else neutral). */
  expression?: Expression
  /** Makes him a button. Petting plays the reaction, then calls this (sounds, hearts…). */
  onPet?: () => void
  /** Accessible name when pettable. */
  petLabel?: string
  /** Accessible name for a meaningful, non-interactive image. Omit for decoration (aria-hidden). */
  label?: string
  /** Head, face and pupils follow a fine pointer (the head clamped to a few degrees). */
  follow?: boolean
  /** Pupils go wide (the laser is close). */
  hunting?: boolean
  /** Show the zzz. Defaults to on when the pose sleeps with its eyes shut. */
  zzz?: boolean
  /** 'auto' follows prefers-reduced-motion; the lab forces the others. */
  motion?: 'auto' | MotionMode
  /** Heavier line for renders under 64px. */
  small?: boolean
  /**
   * Peeking only: draw his paws on the edge and cut him off at it (default). Off when the scene
   * supplies its own edge and paws, like the footer's glass panel, which he shows through.
   */
  ledge?: boolean
  /** Scripted beats for a scene's choreography (an ear flick, a glance), on top of his own life. */
  control?: RefObject<MascotControls | null>
}

/**
 * <Fluffinton pose expression />: the mascot, from the model sheet's rig.
 * Decorative by default; pass onPet for the interactive version.
 */
export default function Fluffinton({
  pose,
  expression,
  onPet,
  petLabel = 'Pet Fluffinton',
  label,
  follow = false,
  hunting = false,
  zzz,
  motion = 'auto',
  small = false,
  ledge = true,
  control,
  className,
  ...rest
}: FluffintonProps) {
  const root = useRef<HTMLElement>(null)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const reduced = useReducedMotion()
  const mode: MotionMode = motion === 'auto' ? (reduced ? 'reduced' : 'full') : motion

  const def = POSES[pose]
  const e = EXPRESSIONS[expression ?? def.expression]
  const shut = def.face && e.shut
  const { pet } = useMascotLife(root, {
    mode,
    blink: def.face && !shut && e.eyes !== 'happy',
    ears: def.face,
    tail: def.tail,
    follow: follow && def.face && !shut,
    glance: def.face && !shut && e.eyes !== 'happy',
    bell: !!def.bell,
    control,
  })

  const showZ = def.zzz && (zzz ?? shut)
  const svg = (
    <svg className="fluff-svg" viewBox={def.viewBox} aria-hidden="true" focusable="false">
      <g className="fluff-purr" style={pivot(...def.base)}>
        {def.render(e, uid, { ledge })}
      </g>
      {showZ && def.zzz && <Zzz x={def.zzz[0]} y={def.zzz[1]} scale={def.zzz[2]} />}
      {def.face && def.hearts && <Hearts x={def.hearts[0]} y={def.hearts[1]} scale={def.hearts[2]} />}
      {def.face && def.prrr && (
        <text className="fluff-prrr" x={def.prrr[0]} y={def.prrr[1]} fontSize={def.prrr[2]}>
          prrr
        </text>
      )}
    </svg>
  )

  const data = {
    'data-pose': pose,
    'data-eyes': shut ? 'shut' : 'open',
    'data-motion': mode,
    'data-hunt': hunting || undefined,
    'data-small': small || undefined,
  }

  if (onPet) {
    return (
      <button
        {...rest}
        {...data}
        ref={root as RefObject<HTMLButtonElement>}
        type="button"
        aria-label={petLabel}
        className={['fluff fluff-pet', className].filter(Boolean).join(' ')}
        onClick={() => {
          pet()
          onPet()
        }}
      >
        {svg}
      </button>
    )
  }
  return (
    <span
      {...rest}
      {...data}
      ref={root as RefObject<HTMLSpanElement>}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={['fluff', className].filter(Boolean).join(' ')}
    >
      {svg}
    </span>
  )
}

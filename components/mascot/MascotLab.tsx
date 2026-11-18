'use client'

import { memo, useCallback, useState } from 'react'
import { EXPRESSIONS, EXPRESSION_LIST, type Expression } from './expressions'
import Fluffinton from './Fluffinton'
import { POSES, POSE_LIST, type Pose } from './poses'

const THEMES = [
  { id: 'light', label: 'Day' },
  { id: 'dark', label: 'Night' },
] as const

type Toggles = { animate: boolean; reduced: boolean; follow: boolean; hunt: boolean }

/** /mascot-lab: every pose × expression × theme, with motion toggles. Dev only. */
export default function MascotLab() {
  const [t, setT] = useState<Toggles>({ animate: true, reduced: false, follow: true, hunt: false })
  const [pets, setPets] = useState(0)
  const motion = !t.animate ? 'off' : t.reduced ? 'reduced' : 'auto'
  const flip = (k: keyof Toggles) => setT((s) => ({ ...s, [k]: !s[k] }))
  // Stable, so a pet only re-renders the counter, not the hundred cats on the boards.
  const onPet = useCallback(() => setPets((n) => n + 1), [])

  return (
    <main className="mx-auto max-w-[1440px] px-4 pt-10 pb-24 sm:px-8">
      <p className="font-mono text-[13px] tracking-[0.12em] text-muted uppercase">Dev only · components/mascot</p>
      <h1 className="mt-3 font-display text-[44px] leading-none sm:text-[64px]">Mascot lab</h1>
      <p className="mt-4 max-w-[640px] text-muted">
        Every pose × expression × theme. Each cat is pettable: click, tap, or Tab to it and press Enter or Space. The
        head follows the pointer on the awake poses.
      </p>

      <div className="sticky top-0 z-10 -mx-4 mt-6 flex flex-wrap items-center gap-2 bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <Toggle on={t.animate} onClick={() => flip('animate')}>
          Animation
        </Toggle>
        <Toggle on={t.reduced} onClick={() => flip('reduced')}>
          Reduced motion
        </Toggle>
        <Toggle on={t.follow} onClick={() => flip('follow')}>
          Head follow
        </Toggle>
        <Toggle on={t.hunt} onClick={() => flip('hunt')}>
          Hunting pupils
        </Toggle>
        <span className="ml-auto font-mono text-[13px] text-muted" aria-live="polite">
          Pets: {pets}
        </span>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {THEMES.map((th) => (
          <div key={th.id} data-theme={th.id} className="rounded-[28px] bg-canvas p-6 text-ink">
            <p className="font-mono text-[13px] tracking-[0.12em] text-muted uppercase">Live · {th.label}</p>
            <div className="mt-4 grid grid-cols-2 items-end gap-6">
              <Fluffinton pose="sit" follow={t.follow} hunting={t.hunt} motion={motion} onPet={onPet} />
              <Fluffinton pose="sleep" motion={motion} onPet={onPet} />
            </div>
          </div>
        ))}
      </section>

      {POSE_LIST.map((pose) => (
        <PoseBoard key={pose} pose={pose} t={t} motion={motion} onPet={onPet} />
      ))}
    </main>
  )
}

const PoseBoard = memo(function PoseBoard({
  pose,
  t,
  motion,
  onPet,
}: {
  pose: Pose
  t: Toggles
  motion: 'auto' | 'reduced' | 'off'
  onPet: () => void
}) {
  const def = POSES[pose]
  const expressions: (Expression | null)[] = def.face ? EXPRESSION_LIST : [null]
  return (
    <section className="mt-14">
      <h2 className="font-display text-[32px] leading-tight">{def.label}</h2>
      <p className="mt-1 font-mono text-[13px] text-muted">
        pose=&quot;{pose}&quot; · {def.note}
      </p>
      {THEMES.map((th) => (
        <div
          key={th.id}
          data-theme={th.id}
          className="mt-4 grid grid-cols-2 gap-3 rounded-[28px] bg-canvas p-4 text-ink sm:grid-cols-4 xl:grid-cols-8"
        >
          {expressions.map((ex) => (
            <figure key={ex ?? 'none'} className="flex flex-col gap-2">
              <div className="grid aspect-square place-items-center rounded-[20px] bg-canvas-alt p-3">
                <div className={pose === 'paw' ? 'w-[45%]' : 'w-full'}>
                  <Fluffinton
                    pose={pose}
                    expression={ex ?? undefined}
                    follow={t.follow}
                    hunting={t.hunt}
                    motion={motion}
                    onPet={def.face ? onPet : undefined}
                  />
                  {pose === 'peek' && <div className="-mt-[7%] h-3 rounded-full border-2 border-ink/60 bg-surface" />}
                </div>
              </div>
              <figcaption className="px-1 font-mono text-[12px] text-muted">
                {ex ? `${ex} · ${EXPRESSIONS[ex].label}` : 'no face'} · {th.label}
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </section>
  )
})

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-11 rounded-full border-[1.5px] px-[18px] text-[15px] font-semibold transition-colors ${
        on ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface text-ink'
      }`}
    >
      {children}
    </button>
  )
}

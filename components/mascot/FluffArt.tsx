/**
 * Fluffinton drawn straight into another illustration's SVG (the team portrait, the Cloud
 * Loft card): still, decorative, no runtime. Pass the scale you draw him at so his outline
 * keeps its weight; children are placed in head units (centre 150, eyes on y 130).
 *
 *   <FluffArt x={276} y={300} scale={0.26} />
 */
import { EXPRESSIONS, type Expression } from './expressions'
import { Head, Mitten, strokeFor } from './parts'

type Props = {
  /** Where his eyes' midpoint lands in the host drawing. */
  x: number
  y: number
  scale: number
  rotate?: number
  expression?: Expression
  /** `head`: the head alone. `paws`: his two front paws only, resting on an edge at head-unit y 194. */
  part?: 'head' | 'paws'
}

export function FluffArt({ x, y, scale, rotate = 0, expression = 'neutral', part = 'head' }: Props) {
  return (
    <g
      className="fluff"
      data-motion="off"
      aria-hidden="true"
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale}) translate(-150 -130)`}
      style={strokeFor(scale)}
    >
      {part === 'head' ? (
        <Head e={EXPRESSIONS[expression]} collar={false} />
      ) : (
        <>
          <Mitten x={104} y={194} />
          <Mitten x={196} y={194} />
        </>
      )}
    </g>
  )
}

/**
 * One front paw on its own, for a scene that hooks it over an edge of its own (the footer's
 * glass panel). 4:3 box; the edge should cross it about 62% of the way down.
 */
export function FluffPaw({ className }: { className?: string }) {
  return (
    <svg viewBox="-17 -19 34 25.5" aria-hidden="true" className={className}>
      <g className="fluff" data-motion="off">
        <Mitten x={0} y={0} />
      </g>
    </svg>
  )
}

/**
 * Expressions (model sheet §04): eyes and mouth swap, the head never changes shape.
 * Ears move for curious and unimpressed; some expressions tip the head about the neck.
 */
export type EyeSet = 'round' | 'curious' | 'down' | 'sleepy' | 'meh' | 'happy'
export type MouthSet = 'smile' | 'small' | 'open' | 'flat' | 'o' | 'yawn'

export type ExpressionDef = {
  label: string
  /** The open-eye layer. Shut expressions keep a sleepy pair here for when he stirs. */
  eyes: EyeSet
  mouth: MouthSet
  /** Eyes closed at rest (asleep, slow-blink content). */
  shut: boolean
  /** Head tilt in degrees, about the neck. */
  tilt: number
  /** Ear angles [left, right] in degrees. */
  ears: [number, number]
}

export const EXPRESSIONS = {
  neutral: { label: 'Neutral', eyes: 'round', mouth: 'smile', shut: false, tilt: 0, ears: [0, 0] },
  content: { label: 'Slow-blink content', eyes: 'sleepy', mouth: 'smile', shut: true, tilt: 0, ears: [0, 0] },
  sleepy: { label: 'Sleepy', eyes: 'sleepy', mouth: 'small', shut: false, tilt: -6, ears: [0, 0] },
  curious: { label: 'Curious', eyes: 'curious', mouth: 'o', shut: false, tilt: -10, ears: [-6, 4] },
  delighted: { label: 'Delighted', eyes: 'happy', mouth: 'open', shut: false, tilt: 0, ears: [0, 0] },
  unimpressed: { label: 'Mildly unimpressed', eyes: 'meh', mouth: 'flat', shut: false, tilt: 0, ears: [-16, 16] },
  watching: { label: 'Eyeing the yarn', eyes: 'down', mouth: 'small', shut: false, tilt: 9, ears: [0, 0] },
  yawning: { label: 'Yawning', eyes: 'happy', mouth: 'yawn', shut: false, tilt: 0, ears: [-4, 4] },
} satisfies Record<string, ExpressionDef>

export type Expression = keyof typeof EXPRESSIONS
export const EXPRESSION_LIST = Object.keys(EXPRESSIONS) as Expression[]

/**
 * Reads brand/logo.svg and names its layers by what they draw, from colour and position (never
 * by order), so a redrawn logo keeps working. Shared by brand-assets.mjs (which tags the layers
 * with ids in components/logo-art.ts) and mascot-face.mjs (which maps them onto the mascot).
 * Throws if a layer it needs is missing.
 */
const COCOA = '#38150E'
const SHADOW = '#E1E0DC'
const FUR = '#F8FAF5'

export function logoLayers(svg) {
  const layers = [...svg.matchAll(/<path([^>]*)\/?>/g)].map(([tag, attrs], index) => {
    const d = attrs.match(/\sd="([^"]+)"/)[1]
    const fill = attrs.match(/fill="([^"]+)"/)[1].toUpperCase()
    const t = attrs.match(/translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)/)
    const [tx, ty] = t ? [+t[1], +t[2]] : [0, 0]
    const n = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number)
    const xs = []
    const ys = []
    for (let i = 0; i < n.length; i += 2) {
      xs.push(n[i] + tx)
      ys.push(n[i + 1] + ty)
    }
    const box = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
    return {
      index,
      tag,
      fill,
      box,
      xs,
      ys,
      cx: (box.x0 + box.x1) / 2,
      cy: (box.y0 + box.y1) / 2,
      w: box.x1 - box.x0,
      h: box.y1 - box.y0,
    }
  })

  const one = (what, list) => {
    if (list.length !== 1) throw new Error(`Expected one ${what} layer in brand/logo.svg, found ${list.length}`)
    return list[0]
  }
  const big = (l) => l.w > 1000
  const inside = (l, o, pad = 0) =>
    l.cx > o.box.x0 - pad && l.cx < o.box.x1 + pad && l.cy > o.box.y0 - pad && l.cy < o.box.y1 + pad

  const fur = one(
    'fur',
    layers.filter((l) => l.fill === FUR && big(l)),
  )
  const line = one(
    'outline',
    layers.filter((l) => l.fill === COCOA && big(l)),
  )
  const irisL = one(
    'hazel iris',
    layers.filter((l) => l.fill === '#94775F'),
  )
  const irisR = one(
    'sky iris',
    layers.filter((l) => l.fill === '#91BBD7'),
  )
  const faceX = (irisL.cx + irisR.cx) / 2
  const nose = one(
    'nose',
    layers.filter((l) => l.fill === '#D8ABA7'),
  )
  const tongue = one(
    'tongue',
    layers.filter((l) => l.fill === '#C7828E'),
  )
  const [earL, earR] = layers.filter((l) => l.fill === '#CCAEA4').sort((a, b) => a.cx - b.cx)
  if (!earL || !earR) throw new Error('Expected two inner-ear layers in brand/logo.svg')

  const eye = (iris) => {
    const dark = one(
      'eye outline',
      layers.filter((l) => l.fill === COCOA && !big(l) && inside(iris, l)),
    )
    const shine = layers.filter((l) => l.fill === FUR && l.w < 120 && inside(l, iris, 20)).sort((a, b) => b.w - a.w)
    if (shine.length !== 2) throw new Error('Expected two highlights in each eye of brand/logo.svg')
    return { dark, iris, shine }
  }
  const eyeL = eye(irisL)
  const eyeR = eye(irisR)
  const mouth = one(
    'nose and mouth line',
    layers.filter(
      (l) =>
        l.fill === COCOA &&
        !big(l) &&
        Math.abs(l.cx - faceX) < 120 &&
        l.box.y0 < nose.box.y1 &&
        l.box.y1 > tongue.box.y0,
    ),
  )
  const near = (l, x) => Math.abs(l.cx - x) < 120
  const muzzle = one(
    'muzzle shading',
    layers.filter((l) => l.fill === SHADOW && !big(l) && near(l, faceX) && l.box.y1 < nose.box.y1),
  )
  const chin = one(
    'chin shading',
    layers.filter((l) => l.fill === SHADOW && !big(l) && near(l, faceX) && l.box.y0 > tongue.box.y1),
  )
  const whiskers = layers.filter(
    (l) =>
      l.fill === COCOA && l.h < 140 && l.w > 150 && l !== mouth && l.cy > irisL.box.y1 && Math.abs(l.cx - faceX) > 200,
  )
  if (whiskers.length !== 6) throw new Error(`Expected six whiskers in brand/logo.svg, found ${whiskers.length}`)
  const earLine = (ear) =>
    one(
      'inner-ear line',
      layers.filter((l) => l.fill === COCOA && !big(l) && inside(l, ear, 10) && l.w > 200),
    )

  const face = new Set(
    [eyeL, eyeR].flatMap((e) => [e.dark, e.iris, ...e.shine]).concat([mouth, nose, tongue, muzzle, chin, ...whiskers]),
  )
  // Everything else is the head itself: fur, outline, ears and their shading, in the logo's own order.
  const head = layers.filter((l) => !face.has(l))

  const roles = {
    'eye-l-dark': eyeL.dark,
    'eye-l-iris': eyeL.iris,
    'eye-l-shine': eyeL.shine[0],
    'eye-l-glint': eyeL.shine[1],
    'eye-r-dark': eyeR.dark,
    'eye-r-iris': eyeR.iris,
    'eye-r-shine': eyeR.shine[0],
    'eye-r-glint': eyeR.shine[1],
    mouth,
    nose,
    tongue,
    muzzle,
    chin,
    ...Object.fromEntries(whiskers.map((w, i) => [`whisker-${i + 1}`, w])),
  }
  head.forEach((l, i) => (roles[`head-${i + 1}`] = l))
  return {
    layers,
    roles,
    /** Head layers (not the face) in drawing order, and the ones that belong to each ear. */
    head,
    ears: { l: [earL, earLine(earL)], r: [earR, earLine(earR)] },
    fur,
    line,
    eyes: { l: { x: irisL.cx, y: irisL.cy }, r: { x: irisR.cx, y: irisR.cy } },
    /** The pupil each iris crescent wraps: a circle fitted to the crescent's inner edge. */
    pupils: { l: pupilOf(irisL), r: pupilOf(irisR) },
  }
}

/**
 * The iris is drawn as a crescent round a pupil that is part of the eye's dark shape. Its inner
 * edge is the nearer half of its points (by distance from the crescent's own middle); a least-squares
 * circle through them is the pupil. Logo units.
 */
function pupilOf(iris) {
  const pts = iris.xs.map((x, i) => [x, iris.ys[i]])
  const d = (p) => Math.hypot(p[0] - iris.cx, p[1] - iris.cy)
  const inner = [...pts].sort((a, b) => d(a) - d(b)).slice(0, Math.floor(pts.length / 2))
  // Kasa fit: x² + y² + Dx + Ey + F = 0, by Cramer's rule on the normal equations.
  const sum = (fn) => inner.reduce((t, p) => t + fn(p), 0)
  const [x, y, z] = [(p) => p[0], (p) => p[1], (p) => p[0] * p[0] + p[1] * p[1]]
  const m = [
    [sum((p) => x(p) * x(p)), sum((p) => x(p) * y(p)), sum(x)],
    [sum((p) => x(p) * y(p)), sum((p) => y(p) * y(p)), sum(y)],
    [sum(x), sum(y), inner.length],
  ]
  const v = [-sum((p) => x(p) * z(p)), -sum((p) => y(p) * z(p)), -sum(z)]
  const det = (a) =>
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) -
    a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) +
    a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
  const swap = (k) => m.map((row, i) => row.map((c, j) => (j === k ? v[i] : c)))
  const [D, E, F] = [0, 1, 2].map((k) => det(swap(k)) / det(m))
  const cx = -D / 2
  const cy = -E / 2
  return { cx, cy, r: Math.sqrt(cx * cx + cy * cy - F) }
}

/** The logo's SVG with `id="logo-<role>"` on every layer the mascot draws. */
export function tagLayers(svg, roles) {
  const byIndex = new Map(Object.entries(roles).map(([role, l]) => [l.index, role]))
  let i = -1
  return svg.replace(/<path\b/g, (m) => {
    i++
    return byIndex.has(i) ? `<path id="logo-${byIndex.get(i)}"` : m
  })
}

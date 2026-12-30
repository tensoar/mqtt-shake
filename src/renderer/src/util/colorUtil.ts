import { DEFAULT_DARK_PRIMARY, DEFAULT_LIGHT_PRIMARY } from '@shared/constants'

interface RGB {
  r: number
  g: number
  b: number
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '').trim()
  const norm = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const num = parseInt(norm, 16)
  if (Number.isNaN(num)) return { r: 15, g: 118, b: 110 }
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`
}

function luminance({ r, g, b }: RGB): number {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

const lighten = ({ r, g, b }: RGB, a: number): RGB => ({
  r: r + (255 - r) * a,
  g: g + (255 - g) * a,
  b: b + (255 - b) * a
})

const darken = ({ r, g, b }: RGB, a: number): RGB => ({
  r: r * (1 - a),
  g: g * (1 - a),
  b: b * (1 - a)
})

export function resolveAdaptiveBrand(primaryColor: string, isDark: boolean) {
  const base = primaryColor || (isDark ? DEFAULT_DARK_PRIMARY : DEFAULT_LIGHT_PRIMARY)
  let rgb = hexToRgb(base)
  if (primaryColor) {
    const lum = luminance(rgb)
    if (isDark && lum < 0.2) rgb = lighten(rgb, 0.28)
    else if (!isDark && lum > 0.6) rgb = darken(rgb, 0.28)
  }
  const primary = rgbToHex(rgb)
  const endHex = rgbToHex(isDark ? lighten(rgb, 0.16) : lighten(rgb, 0.12))
  return {
    primary,
    soft: `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${isDark ? 0.18 : 0.1})`,
    border: `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${isDark ? 0.42 : 0.28})`,
    thumb: `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, 0.34)`,
    thumbHover: `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, 0.6)`,
    gradient: `linear-gradient(135deg, ${primary} 0%, ${endHex} 100%)`
  }
}

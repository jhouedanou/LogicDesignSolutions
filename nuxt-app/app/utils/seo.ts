// Helpers SEO partagés (auto-importés par Nuxt depuis app/utils).
// Le domaine canonique suit les 301 du .htaccess / server/middleware/canonical-host.ts :
// https, sans www, sans barre oblique finale.

export const SITE_URL = 'https://logic-design-solutions.com'
export const SITE_NAME = 'Logic Design Solutions'
export const LOGO_URL = 'https://api.logic-design-solutions.com/wp-content/uploads/2025/12/logo22.png'
export const SITE_PHONE = '+33 1 45 92 24 47'

/** URL absolue canonique : https, domaine principal, sans slash final (racine comprise). */
export const absoluteUrl = (path = '/'): string => {
  const [pathname = '/', query] = path.split('?')
  const clean = pathname.replace(/\/+$/, '')
  return `${SITE_URL}${clean}${query ? `?${query}` : ''}`
}

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  laquo: '«', raquo: '»', reg: '®', trade: '™', copy: '©', deg: '°', times: '×'
}

/** HTML -> texte brut : balises retirées, entités décodées, espaces normalisés. */
export const htmlToText = (html?: string | null): string => {
  if (!html) return ''
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
}

/** Meta description (~150-160 caractères) coupée sur une limite de mot. */
export const buildDescription = (html?: string | null, max = 158): string => {
  const text = htmlToText(html)
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`
}

/** Entrée useHead pour un bloc JSON-LD (« < » échappé pour ne jamais fermer la balise script). */
export const jsonLdScript = (data: Record<string, unknown>, key: string) => ({
  key,
  type: 'application/ld+json',
  innerHTML: JSON.stringify(data).replace(/</g, '\\u003c')
})

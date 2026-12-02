import { ref } from 'vue'

interface WordPressProduct {
  id: number
  slug: string
  title: { rendered: string }
  content: { rendered: string }
  excerpt?: { rendered: string }
  product_cat?: number[]
  acf?: { seo_description?: string } | unknown[]
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>
    'wp:term'?: Array<Array<{
      id: number
      name: string
      slug: string
      taxonomy: string
    }>>
  }
}

export const useWPProductBySlug = async (slug: string) => {
  const data = ref<WordPressProduct | null>(null)
  const error = ref<string | null>(null)
  const pending = ref(true)

  if (!slug || slug === 'undefined' || !slug.trim()) {
    console.warn('useWPProductBySlug called with invalid slug:', slug)
    error.value = 'Invalid slug provided'
    pending.value = false
    return { data, error, pending }
  }

  try {
    // Le cache LiteSpeed de WordPress indexe les réponses REST sur la query string exacte :
    // sans paramètre variable, une fiche peut afficher indéfiniment une version périmée
    // (ex. champ ACF seo_description rempli mais jamais servi). `_cb` change chaque minute :
    // une modification WordPress apparaît en 1 minute max, et le cache absorbe le trafic entre-temps.
    const cacheBucket = Math.floor(Date.now() / 60_000)
    const response = await fetch(
      `https://api.logic-design-solutions.com/wp-json/wp/v2/product?slug=${encodeURIComponent(slug)}&_embed&_cb=${cacheBucket}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch product: ${response.status}`)
    }

    const products = await response.json()
    
    // WordPress returns an array when searching by slug
    if (Array.isArray(products) && products.length > 0) {
      data.value = products[0]
    } else {
      error.value = 'Product not found'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
    console.error('Error fetching product by slug:', error.value)
  } finally {
    pending.value = false
  }

  return {
    data,
    error,
    pending
  }
}

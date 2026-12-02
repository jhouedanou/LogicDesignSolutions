// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  devtools: { enabled: true },

  // SSR et génération statique
  ssr: true,

  // CSS Configuration
  css: [
    '~/assets/css/font-optimization.css',
    '~/assets/css/merged-vendors.min.css',
    '~/assets/scss/main.scss'
  ],

  // App Configuration
  app: {
    // L'app est déployée sur la racine du domaine
    baseURL: '/',
    
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'Logic Design Solutions',
      meta: [
        { name: 'description', content: 'Professional web development and digital solutions' },
        { name: 'format-detection', content: 'telephone=no' }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },

  // Runtime Configuration
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'https://api.logic-design-solutions.com/wp-json'
    }
  },

  // TypeScript Configuration
  typescript: {
    strict: true,
    typeCheck: false
  },

  // Experimental Features
  experimental: {
    payloadExtraction: true,
    viewTransition: true
  },

  // Build Configuration
  build: {
    transpile: []
  },

  // Router Configuration
  router: {
    options: {
      strict: true
    }
  },

  // Nitro Configuration (Server) — preset auto-détecté (Vercel en prod, node-server via NITRO_PRESET si besoin)
  nitro: {
    compressPublicAssets: true
  },

  // Redirections permanentes (SSR, 301)
  // /product-category était une maquette statique (contenu codé en dur, liens vers /product-detail) :
  // la vraie vue catégorie est /products?cat=ID.
  routeRules: {
    '/product-category': { redirect: { to: '/products', statusCode: 301 } }
  },

  // Modules
  modules: [
    '@nuxt/image',
    '@nuxtjs/sitemap'
  ],

  // Sitemap Configuration
  site: {
    url: 'https://logic-design-solutions.com'
  },

  sitemap: {
    sources: [
      '/_api/__sitemap__/urls'
    ],
    // Anciennes pages qui redirigent (301) vers /news/[slug] et /products/[slug] :
    // le module les découvre dans app/pages, mais un sitemap ne doit lister que des URL finales.
    // /test : page technique de vérification du routage, non destinée à l'indexation.
    exclude: [
      '/news-detail',
      '/product-detail',
      '/test'
    ]
  },

  // Image Configuration
  image: {
    format: ['webp', 'jpeg'],
    quality: 80,
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536
    },
    presets: {
      thumbnail: {
        modifiers: {
          format: 'webp',
          width: 300,
          height: 300,
          quality: 80
        }
      },
      productThumb: {
        modifiers: {
          format: 'webp',
          width: 150,
          quality: 75,
          fit: 'cover'
        }
      },
      productCard: {
        modifiers: {
          format: 'webp',
          width: 212,
          quality: 80,
          fit: 'cover'
        }
      },
      card: {
        modifiers: {
          format: 'webp',
          width: 500,
          height: 350,
          quality: 80
        }
      },
      hero: {
        modifiers: {
          format: 'webp',
          width: 1200,
          height: 600,
          quality: 80
        }
      },
      lcp: {
        modifiers: {
          format: 'webp',
          width: 1920,
          height: 800,
          quality: 85,
          fit: 'cover'
        }
      },
      featured: {
        modifiers: {
          format: 'webp',
          width: 1920,
          height: 1080,
          quality: 80
        }
      }
    }
  },

  // Directory Configuration
  srcDir: 'app',

  // Imports Configuration
  imports: {
    dirs: [
      'composables/**',
      '../composables/**'
    ]
  },

  // Vite Configuration
  vite: {
    server: {
      watch: {
        ignored: ['**/node_modules/**', '**/dist/**', '**/.git/**', '**/.nuxt/**', '**/.output/**', '**/coverage/**', '**/.nyc_output/**', '**/*.{jpg,jpeg,png,gif,webp,svg,ico,pdf,mp4,avi,mov,woff,woff2,ttf,otf,eot}'],
        usePolling: true,
        interval: 5000,
        binaryInterval: 10000
      },
      fs: {
        strict: true
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/scss/_variables.scss" as *;'
        }
      },
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:replace-color-adjust',
            Once(root: any) {
              root.walkDecls(/^-webkit-print-color-adjust$|^color-adjust$/, (decl: any) => {
                if (decl.prop === 'color-adjust') {
                  decl.prop = 'print-color-adjust';
                }
              });
            }
          }
        ]
      }
    },
    build: {
      cssCodeSplit: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            'vue-vendor': ['vue', 'vue-router']
          }
        }
      }
    }
  }
})

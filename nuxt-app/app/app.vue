<template>
  <PageLoader />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
// Défini ici (et non dans le layout) pour couvrir aussi les pages en `layout: false` (accueil).
// Une seule occurrence du nom du site : un suffixe « - Logic Design Solutions » déjà présent
// dans le titre de la page est retiré avant d'ajouter « | Logic Design Solutions ».
const SUFFIX_RE = /\s*[-|–—]\s*Logic Design Solutions\s*$/i

useHead({
  titleTemplate: (chunk?: string) => {
    const clean = (chunk || '').replace(SUFFIX_RE, '').trim()
    if (!clean) return SITE_NAME
    if (clean.toLowerCase().includes(SITE_NAME.toLowerCase())) return clean
    return `${clean} | ${SITE_NAME}`
  }
})
</script>

<script setup lang="ts">
import { copy } from '@/config/copy'
// Mismo orden que la maqueta del cliente. El inicio presenta y deriva: el detalle vive en las páginas de cada sección
// (productos, aplicaciones, características, inocuidad, nosotros, contacto).
import HeroSection from '@/components/home/HeroSection.vue'
import ProductsSection from '@/components/home/ProductsSection.vue'
import CertSection from '@/components/home/CertSection.vue'
import BackingSection from '@/components/home/BackingSection.vue'
import CtaBand from '@/components/shared/CtaBand.vue'
</script>

<template>
  <div class="home">
    <HeroSection />
    <CertSection />
    <ProductsSection />
    <BackingSection />
    <CtaBand
      :eyebrow="copy.HomeView.eyebrow"
      :title="copy.HomeView.title"
      :text="copy.HomeView.text"
      :label="copy.HomeView.label"
    />
  </div>
</template>

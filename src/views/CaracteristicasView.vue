<script setup lang="ts">
import { copy } from '@/config/copy'
import { site } from '@/config/site'
import PageBanner from '@/components/shared/PageBanner.vue'
import AnatomySection from '@/components/home/AnatomySection.vue'
import BlueprintSection from '@/components/home/BlueprintSection.vue'
import FaqSection from '@/components/home/FaqSection.vue'
import CtaBand from '@/components/shared/CtaBand.vue'
</script>

<template>
  <div class="features">
    <PageBanner
      :eyebrow="site.pages.caracteristicas.eyebrow"
      :title="site.pages.caracteristicas.title"
      :text="site.pages.caracteristicas.text"
    />

    <AnatomySection />
    <BlueprintSection />
    <FaqSection />

    <CtaBand
      :eyebrow="copy.CaracteristicasView.eyebrow"
      :title="copy.CaracteristicasView.title"
      :text="copy.CaracteristicasView.text"
      :label="copy.CaracteristicasView.label"
    />
  </div>
</template>

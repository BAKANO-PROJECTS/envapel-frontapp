<script setup lang="ts">
import ContentFilters from '@/components/admin/ContentFilters.vue'
import AdminBar from '@/components/admin/AdminBar.vue'
import GalleryEditor from '@/components/admin/GalleryEditor.vue'
import { useContentEditor } from '@/composables/useContentEditor'
const {
  photos,
  group,
  groups,
  search,
  busy,
  loading,
  draft,
  original,
  visible,
  changed,
  failedProducts,
  reset,
  start,
  save,
  upload,
  publication,
} = useContentEditor()
</script>
<template>
  <div class="workspace">
    <AdminBar />
    <section class="desk">
      <header>
        <div>
          <p class="kicker">Envapel / Sitio web</p>
          <h1>{{ photos ? 'Imágenes' : 'Contenido' }}</h1>
        </div>
        <button class="btn btn--primary" :disabled="busy || !changed.length" @click="save">
          {{
            busy
              ? 'Procesando…'
              : changed.length
                ? 'Publicar cambios (' + changed.length + ')'
                : 'Publicar cambios'
          }}
        </button>
      </header>
      <div v-if="loading" class="skeleton" role="status" aria-label="Cargando contenido"></div>
      <button
        v-else-if="!publication || !Object.keys(draft).length"
        class="btn btn--dark"
        @click="start"
      >
        Volver a cargar
      </button>
      <template v-else>
        <div class="tools">
          <select v-if="!photos" v-model="group" aria-label="Sección" @change="search = ''">
            <option v-for="g in groups" :key="g">{{ g }}</option>
          </select>
          <input
            v-model="search"
            type="search"
            aria-label="Buscar"
            placeholder="Buscar en todas las secciones…"
          />
        </div>
        <div class="summary">
          <h2>
            {{ search ? 'Resultados' : photos ? 'Galería del sitio' : group }} ·
            {{ visible.length }}
          </h2>
          <button v-if="changed.length" :disabled="busy" @click="reset">Descartar cambios</button>
        </div>
        <p v-if="photos">
          JPG, PNG o WebP de hasta 4 MB por imagen. En cada carrusel, la foto principal aparece
          primero. Publica los cambios para que se vean en la web.
        </p>
        <p v-if="failedProducts" role="alert">
          No se cargaron los carruseles ni los planos. Publica tus otros cambios y vuelve a cargar
          la página.
        </p>
        <ContentFilters v-model="search" :photos="photos" />
        <p v-if="!visible.length">No encontramos campos para esa búsqueda.</p>
        <div :class="{ gallery: photos }">
          <article
            v-for="f in visible"
            :key="f.key"
            :class="{ modified: draft[f.key] !== original[f.key], wide: f.gallery }"
          >
            <div class="heading">
              <label :for="f.key">{{ photos || search ? f.group + ' · ' : '' }}{{ f.label }}</label>
              <button
                v-if="draft[f.key] !== f.original"
                :disabled="busy"
                @click="draft[f.key] = f.original"
              >
                Restaurar original
              </button>
            </div>
            <GalleryEditor
              v-if="f.gallery"
              v-model="draft[f.key]!"
              :product="f.gallery"
              :busy="busy"
              @upload="(event, index) => upload(event, f, index)"
            />
            <template v-else-if="f.image">
              <img
                v-if="draft[f.key]"
                :src="draft[f.key]"
                :alt="f.group + ' ' + f.label"
                loading="lazy"
              />
              <p v-else>Se muestra la ilustración original del sitio.</p>
              <label class="pick"
                >Cambiar imagen<input
                  :id="f.key"
                  type="file"
                  accept="image/jpeg,image/webp,image/png"
                  :disabled="busy"
                  @change="upload($event, f)"
              /></label>
            </template>
            <textarea
              v-else-if="f.original.length > 75"
              :id="f.key"
              v-model="draft[f.key]"
              :disabled="busy"
              :rows="Math.min(9, Math.ceil(f.original.length / 80) + 1)"
              maxlength="6000"
            />
            <input v-else :id="f.key" v-model="draft[f.key]" :disabled="busy" maxlength="6000" />
          </article>
        </div>
      </template>
    </section>
  </div>
</template>
<style scoped lang="scss">
.workspace {
  background: #f4f6f3;
  min-height: 100vh;
  flex: 1;
}
.desk {
  max-width: 1080px;
  margin: auto;
  padding: 0 clamp(1rem, 4vw, 4rem) 5rem;
}
header,
.tools,
.summary,
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  flex-wrap: wrap;
}
header {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #f4f6f3f5;
  padding: 1.6rem 0;
  border-bottom: 1px solid $line;
  backdrop-filter: blur(12px);
}
.kicker {
  font-size: 0.72rem;
  font-weight: 700;
  color: $forest;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
h1 {
  font-size: clamp(1.7rem, 4vw, 2.45rem);
  letter-spacing: -0.04em;
  margin-top: 0.25rem;
}
h2 {
  font-size: 1.15rem;
}
.tools {
  margin: 1.4rem 0 1.8rem;
}
.tools input {
  flex: 2 1 250px;
}
select {
  flex: 1 1 185px;
  font-weight: 600;
}
.summary,
p {
  margin-bottom: 0.8rem;
}
.kicker {
  margin: 0;
}
p {
  color: $ink-muted;
  font-size: 0.9rem;
}
.gallery {
  @include flex-cards(285px, 1rem);
  align-items: flex-start;
  .wide {
    flex-basis: 100%;
  }
}
.skeleton {
  margin-top: 2rem;
  height: 24rem;
  background: repeating-linear-gradient($line 0 5rem, transparent 5rem 6rem);
  border-radius: $radius-md;
}
article {
  background: white;
  border: 1px solid $line;
  padding: 1.1rem;
  border-radius: 14px;
  margin-bottom: 0.75rem;
  min-width: 0;
  box-shadow: 0 2px 5px #093f3305;
}
.modified {
  border-color: $forest-mid;
}
.heading {
  margin-bottom: 0.65rem;
}
label {
  font-size: 0.88rem;
  font-weight: 600;
  margin: 0;
}
button:not(.btn),
a {
  font-size: 0.82rem;
  color: $forest;
  text-decoration: underline;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
img {
  height: 182px;
  width: 100%;
  object-fit: contain;
  background: $sand;
  border-radius: 8px;
}
.pick {
  display: block;
  position: relative;
  overflow: hidden;
  color: $forest;
  background: $accent-soft;
  cursor: pointer;
  text-align: center;
  border-radius: 8px;
  padding: 0.7rem;
  margin-top: 0.75rem;
}
.pick:focus-within {
  outline: 2px solid $forest;
}
.pick input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
textarea {
  resize: vertical;
  line-height: 1.55;
}
@media (max-width: 600px) {
  header {
    padding: 0.85rem 0;
  }
  .btn {
    padding: 0.65rem;
    font-size: 0.8rem;
    min-height: 2.5rem;
  }
  .kicker {
    display: none;
  }
}
</style>

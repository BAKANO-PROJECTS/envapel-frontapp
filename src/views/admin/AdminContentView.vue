<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import AdminBar from '@/components/admin/AdminBar.vue'
import { contentService, fields, publication } from '@/services/content'
import { useToastStore } from '@/stores/toast'
const route = useRoute(),
  toast = useToastStore()
const photos = computed(() => !!route.query.fotos)
const group = ref('Portada'),
  search = ref(''),
  busy = ref(false),
  loading = ref(true)
const draft = ref<Record<string, string>>({}),
  original = ref<Record<string, string>>({})
const groups = [...new Set(fields.map((f) => f.group))].sort((a, b) => a.localeCompare(b, 'es'))
const visible = computed(() =>
  fields.filter((f) => {
    const q = search.value.trim().toLowerCase()
    if (photos.value && !f.image) return false
    if (q)
      return [f.group, f.label, f.original, original.value[f.key]]
        .join(' ')
        .toLowerCase()
        .includes(q)
    return photos.value || group.value === f.group
  }),
)
const changed = computed(() => fields.filter((f) => draft.value[f.key] !== original.value[f.key]))
function reset() {
  original.value = Object.fromEntries(
    fields.map((f) => [f.key, publication.value?.fields[f.key] ?? f.original]),
  )
  draft.value = { ...original.value }
}
async function start() {
  loading.value = true
  try {
    await contentService.load()
    reset()
  } catch {
    toast.error('No pudimos cargar el contenido. Vuelve a intentarlo.')
  } finally {
    loading.value = false
  }
}
async function save() {
  if (busy.value || !publication.value) return
  const values = { ...publication.value.fields }
  for (const f of changed.value) {
    const value = draft.value[f.key]?.trim()
    if (
      !value ||
      (f.key.endsWith('_url') && !/^https:\/\/\S+$/i.test(value)) ||
      (f.key === 'site_whatsapp' && !/^\d{7,15}$/.test(value))
    ) {
      toast.error('Revisa ' + f.group + ' · ' + f.label)
      return
    }
    if (value === f.original) delete values[f.key]
    else values[f.key] = value
  }
  busy.value = true
  try {
    await contentService.publish({ revision: publication.value.revision, fields: values })
    reset()
    toast.success('Cambios publicados')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    busy.value = false
  }
}
async function upload(event: Event, key: string) {
  const input = event.target as HTMLInputElement,
    file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (file.size > 4000000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    toast.error('Usa JPG, PNG o WebP de hasta 4 MB')
    return
  }
  busy.value = true
  try {
    draft.value[key] = await contentService.upload(file)
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    busy.value = false
  }
}
function warn(event: BeforeUnloadEvent) {
  if (changed.value.length || busy.value) {
    event.preventDefault()
    event.returnValue = true
  }
}
onBeforeRouteLeave(
  () => !busy.value && (!changed.value.length || confirm('¿Salir sin publicar los cambios?')),
)
onMounted(() => {
  void start()
  window.addEventListener('beforeunload', warn)
})
onUnmounted(() => window.removeEventListener('beforeunload', warn))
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
      <p v-if="loading">Cargando contenido…</p>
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
          JPG, PNG o WebP de hasta 4 MB. Para cambiar la foto propia de un producto, abre
          <RouterLink to="/admin">Productos</RouterLink>.
        </p>
        <p v-if="!visible.length">No encontramos campos para esa búsqueda.</p>
        <div :class="{ gallery: photos }">
          <article
            v-for="f in visible"
            :key="f.key"
            :class="{ modified: draft[f.key] !== original[f.key] }"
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
            <template v-if="f.image">
              <img :src="draft[f.key]" :alt="f.group + ' ' + f.label" loading="lazy" />
              <label class="pick"
                >Cambiar imagen<input
                  :id="f.key"
                  type="file"
                  accept="image/jpeg,image/webp,image/png"
                  :disabled="busy"
                  @change="upload($event, f.key)"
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(285px, 100%), 1fr));
  gap: 1rem;
}
article {
  background: white;
  border: 1px solid $line;
  padding: 1.1rem;
  border-radius: 14px;
  margin-bottom: 0.75rem;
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

import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { contentService, fields, publication } from '@/services/content'
import { productService } from '@/services/product.service'
import {
  mediaKeys,
  originalExtras,
  originalPlan,
  parseExtras,
  isImage,
} from '@/services/productMedia'
import { useToastStore } from '@/stores/toast'
import type { AdminProduct } from '@/types'

type Field = (typeof fields)[number] & { gallery?: AdminProduct }

function productFields(product: AdminProduct): Field[] {
  const keys = mediaKeys(product)
  return [
    {
      key: keys.plan,
      group: 'Planos',
      label: 'Plano · ' + product.name,
      image: true,
      original: originalPlan(product),
    },
    {
      key: keys.gallery,
      group: 'Productos',
      label: 'Carrusel · ' + product.name,
      image: true,
      original: originalExtras(product),
      gallery: product,
    },
  ]
}

export function useContentEditor() {
  const route = useRoute()
  const toast = useToastStore()
  const photos = computed(() => !!route.query.fotos)
  const group = ref('Portada')
  const search = ref('')
  const busy = ref(false)
  const loading = ref(true)
  const draft = ref<Record<string, string>>({})
  const original = ref<Record<string, string>>({})
  const products = ref<AdminProduct[]>([])
  const failedProducts = ref(false)
  const all = computed<Field[]>(() => {
    const media = products.value.flatMap(productFields)
    return [...media.filter((f) => !f.gallery), ...media.filter((f) => f.gallery), ...fields]
  })
  const groups = [...new Set(fields.map((f) => f.group))].sort((a, b) => a.localeCompare(b, 'es'))
  function applyFilter() {
    const product = products.value.find((p) => p._id === route.query.producto)
    search.value = product?.name || ''
    group.value = groups.find((g) => g === route.query.seccion) || 'Portada'
  }
  watch(() => route.fullPath, applyFilter)
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const visible = computed(() => {
    const q = normalize(search.value.trim())
    return all.value.filter((f) => {
      if (photos.value && !f.image) return false
      if (q)
        return normalize([f.group, f.label, f.original, original.value[f.key]].join(' ')).includes(
          q,
        )
      return photos.value || group.value === f.group
    })
  })
  const changed = computed(() =>
    all.value.filter((f) => draft.value[f.key] !== original.value[f.key]),
  )
  let revision = 0
  function reset() {
    revision = publication.value?.revision ?? 0
    original.value = Object.fromEntries(
      all.value.map((f) => [f.key, publication.value?.fields[f.key] ?? f.original]),
    )
    draft.value = { ...original.value }
  }
  async function start() {
    loading.value = true
    failedProducts.value = false
    try {
      const [, items] = await Promise.all([
        contentService.load(),
        productService.listAll().catch(() => {
          failedProducts.value = true
          return []
        }),
      ])
      products.value = items
      applyFilter()
      reset()
    } catch {
      toast.error('No pudimos cargar el contenido. Vuelve a intentarlo.')
    } finally {
      loading.value = false
    }
  }
  async function save() {
    if (busy.value || !publication.value || !changed.value.length) return
    const values = { ...publication.value.fields }
    for (const f of changed.value) {
      const value = draft.value[f.key]?.trim() ?? ''
      if (value === f.original) {
        delete values[f.key]
        continue
      }
      if (
        !value ||
        value.length > 6000 ||
        (f.key.endsWith('_url') && !/^https:\/\/\S+$/i.test(value)) ||
        (f.key === 'site_whatsapp' && !/^\d{7,15}$/.test(value))
      ) {
        toast.error('Revisa ' + f.group + ' · ' + f.label)
        return
      }
      values[f.key] = value
    }
    busy.value = true
    try {
      await contentService.publish({ revision, fields: values })
      reset()
      toast.success('Cambios publicados')
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      busy.value = false
    }
  }
  async function upload(event: Event, field: Field, index?: number) {
    const input = event.target as HTMLInputElement
    const files = Array.from(input.files || [])
    input.value = ''
    if (!files.length || busy.value) return
    if (
      files.some(
        (file) =>
          file.size > 4000000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type),
      )
    ) {
      toast.error('Usa JPG, PNG o WebP de hasta 4 MB por imagen')
      return
    }
    busy.value = true
    try {
      for (const file of files) {
        const url = await contentService.upload(file)
        if (!isImage(url)) throw new Error('No se pudo cargar la imagen.')
        if (!field.gallery) {
          draft.value[field.key] = url
          break
        }
        const urls = parseExtras(draft.value[field.key] || '[]')
        urls[index ?? urls.length] = url
        const next = JSON.stringify(urls)
        if (next.length > 6000)
          throw new Error('El carrusel está lleno. Quita una foto para agregar otra.')
        draft.value[field.key] = next
      }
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
  return {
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
  }
}

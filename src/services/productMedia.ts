import { detailFor, type Product } from '@/config/catalog'
import { publication } from './content'

type CatalogProduct = Product & { _id?: string }

// El identificador se conserva al ordenar, renombrar o cambiar la dirección de una ficha.
export function mediaKeys(p: CatalogProduct) {
  return { plan: 'catalog_plan_' + p._id, gallery: 'catalog_gallery_' + p._id }
}

export function isImage(src: unknown): src is string {
  return (
    typeof src === 'string' &&
    /^(?:https:\/\/[^/\s]+\/|http:\/\/localhost:\d+\/|\/images\/)[^\s]+$/.test(src)
  )
}

// Copias independientes de los planos de Envapel. Al sustituir una portada, el API
// anterior elimina su archivo, por eso el plano no debe apuntar a esa misma URL.
export function originalPlan(p: Product) {
  if (['saco-valvulado', 'saco-boca-abierta-pegado'].includes(p.slug)) {
    return '/images/plano-' + p.slug + '.png'
  }
  return p.slug === 'servicio-de-corte-rebobinado' ? p.image?.url || '' : ''
}

export function planFor(p: CatalogProduct) {
  const url = p._id && publication.value?.fields[mediaKeys(p).plan]
  return isImage(url) ? url : originalPlan(p)
}

export function coverFor(p: Product) {
  // Reutilizamos los dos planos ya descargados mientras sigan siendo las portadas.
  const url = p.image?.url
  if (url === 'https://envapel-backapp.vercel.app/api/media/6b2070239da52070661bab55')
    return '/images/plano-saco-boca-abierta-pegado.png'
  if (url === 'https://envapel-backapp.vercel.app/api/media/6b1f69cb60c14f6eb8fe48c3')
    return '/images/plano-saco-valvulado.png'
  return url || detailFor(p.slug)?.image || ''
}

export function originalExtras(p: Product) {
  const extra =
    p.slug === 'servicio-de-corte-rebobinado' ? '/images/bobinas.webp' : detailFor(p.slug)?.image
  return JSON.stringify(extra && extra !== coverFor(p) ? [extra] : [])
}

export function parseExtras(value: string) {
  try {
    const list: unknown = JSON.parse(value)
    return Array.isArray(list) ? list.filter(isImage) : []
  } catch {
    return []
  }
}

export function galleryFor(p: CatalogProduct) {
  const value = p._id && publication.value?.fields[mediaKeys(p).gallery]
  return [...new Set([coverFor(p), ...parseExtras(value || originalExtras(p))].filter(Boolean))]
}

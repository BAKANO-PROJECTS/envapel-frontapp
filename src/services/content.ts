import { shallowRef } from 'vue'
import { site } from '@/config/site'
import { copy } from '@/config/copy'
import {
  productDetails,
  formatComparison,
  sectors,
  layers,
  industries,
  processSteps,
  faqs,
} from '@/config/catalog'
import APIBase from './httpBase'

type Publication = { revision: number; fields: Record<string, string> }
export const publication = shallowRef<Publication>()
export const fields: {
  key: string
  original: string
  image: boolean
  group: string
  label: string
}[] = []
const groups: Record<string, string> = {
  mensajes: 'WhatsApp',
  hero: 'Portada',
  HeroSection: 'Portada',
  HomeView: 'Inicio',
  backing: 'Respaldo',
  products: 'Productos',
  ProductsSection: 'Productos',
  productDetails: 'Fichas técnicas',
  ProductDetailRow: 'Fichas técnicas',
  ProductView: 'Detalle de producto',
  ProductosView: 'Productos',
  formatComparison: 'Comparativa',
  FormatComparison: 'Comparativa',
  AplicacionesView: 'Aplicaciones',
  sectors: 'Sectores',
  industries: 'Industrias',
  IndustriesSection: 'Industrias',
  CaracteristicasView: 'Características',
  anatomy: 'Capas',
  AnatomySection: 'Capas',
  layers: 'Capas',
  blueprint: 'Planos',
  BlueprintSection: 'Planos',
  SackBlueprint: 'Planos',
  cert: 'Certificación',
  foodSafety: 'Inocuidad',
  InocuidadView: 'Inocuidad',
  about: 'Nosotros',
  NosotrosView: 'Nosotros',
  plant: 'Planta',
  PlantSection: 'Planta',
  sustainability: 'Sostenibilidad',
  SostenibilidadView: 'Sostenibilidad',
  ContactoView: 'Contacto',
  address: 'Contacto',
  quote: 'Cotización',
  QuoteSection: 'Cotización',
  faq: 'Preguntas frecuentes',
  faqs: 'Preguntas frecuentes',
  process: 'Proceso',
  processSteps: 'Proceso',
  nav: 'Menú',
  productSubnav: 'Menú',
  TheHeader: 'Menú',
  TheFooter: 'Pie de página',
  BrandLogo: 'Marca',
  WhatsAppFloat: 'WhatsApp',
  NotFoundView: 'Página 404',
  whatsappDefault: 'WhatsApp',
  sisterBrand: 'Marca asociada',
}
const labels: Record<string, string> = {
  mission: 'Misión',
  vision: 'Visión',
  quality: 'Política de calidad',
  seal: 'Sello de certificación',
  flag: 'Bandera de Ecuador',
  diagram: 'Diagrama de capas',
  expand: 'Botón para ampliar',
  name: 'Nombre',
  legalName: 'Razón social',
  group: 'Grupo',
  ruc: 'RUC',
  tagline: 'Lema',
  slogan: 'Eslogan',
  description: 'Descripción',
  url: 'Enlace HTTPS',
  email: 'Correo',
  phoneDisplay: 'Teléfono visible',
  whatsapp: 'WhatsApp con código de país',
  plant: 'Planta',
  office: 'Oficina',
  mapsQuery: 'Dirección para Google Maps',
  label: 'Etiqueta',
  eyebrow: 'Antetítulo',
  title: 'Título',
  text: 'Descripción',
  primary: 'Botón principal',
  secondary: 'Botón secundario',
  slides: 'Foto',
  src: 'Imagen',
  alt: 'Texto alternativo',
  caption: 'Pie de foto',
  tag: 'Etiqueta',
  band: 'Franja',
  items: 'Elemento',
  cta: 'Botón',
  certTitle: 'Título del certificado',
  certText: 'Certificado',
  points: 'Punto',
  submit: 'Enviar',
  lead: 'Introducción',
  body: 'Párrafo',
  facts: 'Dato',
  value: 'Valor',
  controls: 'Control',
  note: 'Nota',
  paragraphs: 'Párrafo',
  featureTags: 'Característica',
  sectors: 'Sector',
  image: 'Imagen',
  imageAlt: 'Texto alternativo',
  criteria: 'Criterio',
  open: 'Boca abierta',
  valve: 'Valvulado',
  intro: 'Introducción',
  format: 'Formato',
  role: 'Función',
  detail: 'Detalle',
  q: 'Pregunta',
  a: 'Respuesta',
  placeholder: 'Ejemplo',
  whatsappDefault: 'Mensaje inicial',
}
function label(k: string): string {
  if (/^\d+$/.test(k)) return String(Number(k) + 1)
  const base = k.replace(/\d+$/, '')
  return (labels[base] || base.charAt(0).toUpperCase() + base.slice(1)) + ' ' + k.slice(base.length)
}
// Solo los textos existentes son editables. Las claves remotas nunca se usan para recorrer objetos.
function register(object: object, path: string[]) {
  for (const [key, value] of Object.entries(object)) {
    if (['admin', 'icon', 'slug', 'id', 'formatSlug', 'tone', 'to', 'social'].includes(key))
      continue
    const parts = [...path, key]
    if (typeof value === 'object' && value) {
      register(value, parts)
      continue
    }
    if (typeof value !== 'string') continue
    const id = parts.join('_')
    const image = ['src', 'image'].includes(key)
    const page = parts[1] === 'pages'
    const section = parts[page ? 2 : 1]!
    const group = parts.includes('seal')
      ? 'Nosotros'
      : (groups[section] ?? (page ? label(section).trim() : 'Empresa'))
    const names = parts.slice(page ? 3 : parts.length > 2 ? 2 : 1)
    fields.push({
      key: id,
      original: value,
      image,
      group,
      label: names.map((k) => label(k).trim()).join(' · '),
    })
    Object.defineProperty(object, key, {
      enumerable: true,
      configurable: true,
      get() {
        const edit = publication.value?.fields[id]
        if (
          typeof edit !== 'string' ||
          ((image || key === 'url') &&
            !/^https:\/\//i.test(edit) &&
            !(image && /^http:\/\/localhost:\d+\//.test(edit)))
        )
          return value
        return edit
      },
    })
  }
}
register(site, ['site'])
register(copy, ['copy'])
register({ productDetails, formatComparison, sectors, layers, industries, processSteps, faqs }, [
  'catalog',
])

class ContentService extends APIBase {
  async load() {
    const data = (await this.get<Publication>('content', {})).data
    if (!publication.value || data.revision >= publication.value.revision) publication.value = data
  }
  async publish(data: Publication) {
    publication.value = (await this.put<Publication>('admin/content', data)).data
  }
  async upload(file: File) {
    const body = new FormData()
    body.append('image', file)
    return (
      await this.post<{ url: string }>('admin/content/image', body, undefined, { timeout: 60000 })
    ).data.url
  }
}
export const contentService = new ContentService()

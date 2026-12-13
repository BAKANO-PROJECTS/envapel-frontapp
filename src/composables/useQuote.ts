import { copy } from '@/config/copy'
import { computed, reactive, watch } from 'vue'
import { whatsappLink } from '@/config/site'
import { products } from '@/config/catalog'

// Estado de módulo: la ficha de producto puede precargar el tipo de saco antes
// de bajar al formulario.
const form = reactive({
  name: '',
  company: '',
  city: '',
  product: '',
  sack: products[0]!.name,
  weight: '',
  monthly: '',
  printed: 'Sí, con mi marca',
  notes: '',
})

export const monthlyOptions = copy.QuoteSection.consumo
export const printOptions = copy.QuoteSection.impresion
watch(
  () => printOptions[0],
  (next, old) => {
    if (next && form.printed === old) form.printed = next
  },
  { immediate: true },
)

export function useQuote() {
  const canSend = computed(() => form.name.trim().length > 1 && form.product.trim().length > 1)

  // El mensaje sale ya ordenado para que el asesor no tenga que repreguntar.
  const message = computed(() => {
    const lines = [
      copy.mensajes.saludo,
      '',
      `*${copy.mensajes.etiquetas[0]}:* ${form.name}`,
      form.company ? `*${copy.mensajes.etiquetas[1]}:* ${form.company}` : null,
      form.city ? `*${copy.mensajes.etiquetas[2]}:* ${form.city}` : null,
      `*${copy.mensajes.etiquetas[3]}:* ${form.product}`,
      `*${copy.mensajes.etiquetas[4]}:* ${form.sack}`,
      form.weight ? `*${copy.mensajes.etiquetas[5]}:* ${form.weight} kg` : null,
      form.monthly ? `*${copy.mensajes.etiquetas[6]}:* ${form.monthly} sacos` : null,
      `*${copy.mensajes.etiquetas[7]}:* ${form.printed}`,
      form.notes ? `*${copy.mensajes.etiquetas[8]}:* ${form.notes}` : null,
    ]
    return lines.filter((l) => l !== null).join('\n')
  })

  // Vista previa como la pinta WhatsApp: *texto* en negrita. Se escapa primero
  // porque todo viene de lo que escribe el visitante.
  const previewHtml = computed(() =>
    message.value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>'),
  )

  function send() {
    if (!canSend.value) return
    window.open(whatsappLink(message.value), '_blank', 'noopener')
  }

  function preselect(sackName: string) {
    form.sack = sackName
  }

  return { form, canSend, message, previewHtml, send, preselect }
}

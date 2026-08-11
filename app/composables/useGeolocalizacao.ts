import { coordenadaDe } from '~/utils/geo'
import { formatarRegiao } from '~/utils/texto'
import type { Coordenada, Regiao } from '~/types'

export type EstadoGeo = 'inicial' | 'obtendo' | 'ok' | 'negado' | 'indisponivel'

/**
 * Origem da busca por proximidade.
 *
 * Permissão negada não pode quebrar o radar: existe sempre o caminho manual
 * (escolher um bairro já cadastrado) como alternativa à geolocalização.
 */
export function useGeolocalizacao() {
  const origem = useState<Coordenada | null>('confrontos:geo:origem', () => null)
  const estado = useState<EstadoGeo>('confrontos:geo:estado', () => 'inicial')
  const rotulo = useState<string>('confrontos:geo:rotulo', () => '')

  const temOrigem = computed(() => origem.value !== null)

  const mensagem = computed(() => {
    switch (estado.value) {
      case 'obtendo':
        return 'Obtendo sua localização…'
      case 'negado':
        return 'Permissão de localização negada. Escolha um bairro de referência para ordenar por proximidade.'
      case 'indisponivel':
        return 'Seu navegador não expõe geolocalização. Escolha um bairro de referência.'
      case 'ok':
        return `Ordenando a partir de ${rotulo.value}.`
      default:
        return ''
    }
  })

  async function usarMinhaLocalizacao(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      estado.value = 'indisponivel'
      return false
    }

    estado.value = 'obtendo'
    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (posicao) => {
          origem.value = { lat: posicao.coords.latitude, lng: posicao.coords.longitude }
          rotulo.value = 'sua localização atual'
          estado.value = 'ok'
          resolve(true)
        },
        (erro) => {
          estado.value = erro.code === erro.PERMISSION_DENIED ? 'negado' : 'indisponivel'
          resolve(false)
        },
        { timeout: 8000, maximumAge: 60_000 },
      )
    })
  }

  /** Caminho alternativo: usar as coordenadas de um bairro conhecido. */
  function definirOrigemManual(regiao: Regiao): boolean {
    const coordenada = coordenadaDe(regiao)
    if (!coordenada) return false
    origem.value = coordenada
    rotulo.value = formatarRegiao(regiao)
    estado.value = 'ok'
    return true
  }

  function limparOrigem(): void {
    origem.value = null
    rotulo.value = ''
    estado.value = 'inicial'
  }

  return { origem, estado, rotulo, mensagem, temOrigem, usarMinhaLocalizacao, definirOrigemManual, limparOrigem }
}

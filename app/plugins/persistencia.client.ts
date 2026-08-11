import { CHAVE_BANCO, CHAVE_EQUIPE_ATIVA, CHAVE_SESSAO, validarBanco } from '~/data/db'

/**
 * Persistência no localStorage — o "backend" desta versão.
 *
 * Roda antes do middleware de rota, então a sessão restaurada já vale para a
 * primeira navegação: recarregar a página não derruba o cartola para o login.
 * Dado corrompido é descartado em silêncio e o app volta às fixtures.
 */
export default defineNuxtPlugin(() => {
  const banco = useBanco()
  const sessao = useState<string | null>('confrontos:sessao', () => null)
  const equipeAtiva = useState<string | null>('confrontos:equipe-ativa', () => null)

  try {
    const salvo = localStorage.getItem(CHAVE_BANCO)
    if (salvo) {
      const restaurado = JSON.parse(salvo)
      if (validarBanco(restaurado)) banco.value = restaurado
      else localStorage.removeItem(CHAVE_BANCO)
    }
    sessao.value = localStorage.getItem(CHAVE_SESSAO) || null
    equipeAtiva.value = localStorage.getItem(CHAVE_EQUIPE_ATIVA) || null
  } catch {
    localStorage.removeItem(CHAVE_BANCO)
    localStorage.removeItem(CHAVE_SESSAO)
    localStorage.removeItem(CHAVE_EQUIPE_ATIVA)
  }

  function guardar(chave: string, valor: string | null): void {
    try {
      if (valor === null) localStorage.removeItem(chave)
      else localStorage.setItem(chave, valor)
    } catch {
      // Cota estourada ou modo privado: seguir sem persistir é melhor que quebrar.
    }
  }

  watch(banco, (valor) => guardar(CHAVE_BANCO, JSON.stringify(valor)), { deep: true })
  watch(sessao, (valor) => guardar(CHAVE_SESSAO, valor))
  watch(equipeAtiva, (valor) => guardar(CHAVE_EQUIPE_ATIVA, valor))
})

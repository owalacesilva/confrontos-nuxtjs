import { esperar } from '~/data/db'
import type { Cartola } from '~/types'

export interface ResultadoLogin {
  ok: boolean
  erro?: string
}

export function useAuth() {
  const banco = useBanco()
  const cartolaId = useState<string | null>('confrontos:sessao', () => null)
  const equipeAtivaId = useState<string | null>('confrontos:equipe-ativa', () => null)

  const cartola = computed<Cartola | null>(
    () => banco.value.cartolas.find((c) => c.id === cartolaId.value) ?? null,
  )
  const autenticado = computed(() => cartola.value !== null)

  async function login(username: string, senha: string): Promise<ResultadoLogin> {
    await esperar()
    const usuario = banco.value.cartolas.find(
      (c) => c.username.toLowerCase() === username.trim().toLowerCase(),
    )
    if (!usuario || usuario.senha !== senha) {
      return { ok: false, erro: 'Usuário ou senha inválidos.' }
    }

    cartolaId.value = usuario.id
    // Já entra administrando a primeira equipe, para o app nunca abrir sem contexto.
    const primeira = banco.value.equipes.find((e) => e.cartolaId === usuario.id)
    equipeAtivaId.value = primeira?.id ?? null
    return { ok: true }
  }

  function logout(): void {
    cartolaId.value = null
    equipeAtivaId.value = null
  }

  return { cartola, cartolaId, autenticado, login, logout }
}

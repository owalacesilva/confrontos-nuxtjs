/**
 * Rotas protegidas.
 *
 * Tudo exige sessão, com duas exceções: o login e a vitrine pública de um
 * clube (`/times/:id`) — que existe justamente para ser compartilhada.
 * O destino original vai na query `redirecionar`, para o login devolver o
 * cartola onde ele estava.
 */
const PERFIL_PUBLICO = /^\/times\/[^/]+$/

function ehPublica(caminho: string): boolean {
  if (caminho === '/login') return true
  if (caminho === '/times/nova') return false
  return PERFIL_PUBLICO.test(caminho)
}

export default defineNuxtRouteMiddleware((to) => {
  const { autenticado } = useAuth()

  if (autenticado.value) {
    // Já autenticado não tem o que fazer na tela de login.
    if (to.path === '/login') {
      const destino = typeof to.query.redirecionar === 'string' ? to.query.redirecionar : '/painel'
      return navigateTo(destino)
    }
    return
  }

  if (ehPublica(to.path)) return

  return navigateTo({ path: '/login', query: { redirecionar: to.fullPath } })
})

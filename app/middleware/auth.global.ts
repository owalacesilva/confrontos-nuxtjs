/**
 * Protected routes.
 *
 * Everything requires a session, with two exceptions: the login screen and a
 * club's public showcase (`/teams/:id`) — which exists precisely to be shared.
 * The original destination travels in the `redirect` query, so the login screen
 * can send the manager back where they were.
 */
const PUBLIC_PROFILE = /^\/teams\/[^/]+$/

function isPublic(path: string): boolean {
  if (path === '/login') return true
  if (path === '/teams/new') return false
  return PUBLIC_PROFILE.test(path)
}

export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated.value) {
    // An authenticated manager has nothing to do on the login screen.
    if (to.path === '/login') {
      const destination = typeof to.query.redirect === 'string' ? to.query.redirect : '/dashboard'
      return navigateTo(destination)
    }
    return
  }

  if (isPublic(to.path)) return

  return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
})

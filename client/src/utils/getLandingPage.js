export function getLandingPage(user) {
  const permissions = user?.permissions || {}

  const pages = []

  if (permissions.dashboard)
    pages.push('/dashboard')

  if (permissions.pos)
    pages.push('/staff')

  if (permissions.kitchen)
    pages.push('/kitchen')

  if (permissions.inventory)
    pages.push('/inventory')

  if (pages.length === 1) {
    return pages[0]
  }

  return '/portal'
}
describe('Manager access and session', () => {
  it('does not authenticate with empty fields', () => {
    cy.visit('/login')
    cy.get('[data-cy=login-submit]').click()

    cy.contains('Enter your username.').should('be.visible')
    cy.contains('Enter your password.').should('be.visible')
    cy.location('pathname').should('eq', '/login')
  })

  it('shows an error on invalid credentials and keeps the typed username', () => {
    cy.visit('/login')
    cy.get('[data-cy=login-username]').type('walace')
    cy.get('[data-cy=login-password]').type('wrong-password')
    cy.get('[data-cy=login-submit]').click()

    cy.get('[data-cy=login-error]').should('contain.text', 'Invalid')
    cy.get('[data-cy=login-username]').should('have.value', 'walace')
    cy.get('[data-cy=login-password]').should('have.value', '')
    cy.location('pathname').should('eq', '/login')
  })

  it('signs in and lands on the dashboard', () => {
    cy.signIn()

    cy.location('pathname').should('eq', '/dashboard')
    cy.contains('h1', 'Dashboard').should('be.visible')
  })

  it('sends a protected route to the login screen and back to the original destination', () => {
    cy.visit('/round')

    cy.location('pathname').should('eq', '/login')
    cy.location('search').should('contain', 'redirect')

    cy.get('[data-cy=login-username]').type('walace')
    cy.get('[data-cy=login-password]').type('confrontos')
    cy.get('[data-cy=login-submit]').click()

    cy.location('pathname').should('eq', '/round')
  })

  it('keeps the session across a page reload', () => {
    cy.signIn()
    cy.reload()

    cy.location('pathname').should('eq', '/dashboard')
    cy.contains('h1', 'Dashboard').should('be.visible')
  })

  it('ends the session on sign out and blocks protected routes again', () => {
    cy.signIn()
    cy.signOut()

    cy.visit('/dashboard')
    cy.location('pathname').should('eq', '/login')
  })

  it('does not keep an authenticated manager on the login screen', () => {
    cy.signIn()
    cy.visit('/login')

    cy.location('pathname').should('eq', '/dashboard')
  })
})

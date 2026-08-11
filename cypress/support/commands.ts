/// <reference types="cypress" />

/**
 * Helper commands for the end-to-end tests.
 *
 * The app state lives in localStorage, and Cypress clears storage between
 * tests — every test starts from the fixtures, with no manual seeding.
 */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Signs in through the UI and waits until the login screen is left behind. */
      signIn(username?: string, password?: string): Chainable<void>
      /** Switches the team being managed through the navbar selector. */
      switchTeam(name: string): Chainable<void>
      /** Opens the account menu and signs out. */
      signOut(): Chainable<void>
    }
  }
}

Cypress.Commands.add('signIn', (username = 'walace', password = 'confrontos') => {
  cy.visit('/login')
  cy.get('[data-cy=login-username]').clear().type(username)
  cy.get('[data-cy=login-password]').clear().type(password)
  cy.get('[data-cy=login-submit]').click()
  cy.location('pathname').should('not.eq', '/login')
})

Cypress.Commands.add('switchTeam', (name: string) => {
  cy.get('[data-target=teams-menu]').click()
  cy.contains('#teams-menu a', name).click({ force: true })
})

Cypress.Commands.add('signOut', () => {
  cy.get('[data-target=account-menu]').click()
  cy.contains('#account-menu a', 'Sign out').click({ force: true })
  cy.location('pathname').should('eq', '/login')
})

export {}

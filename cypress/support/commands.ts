/// <reference types="cypress" />

/**
 * Comandos de apoio aos testes de ponta a ponta.
 *
 * O estado do app vive no localStorage, e o Cypress limpa o storage entre
 * testes — cada teste começa das fixtures, sem precisar de seed manual.
 */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Autentica pela interface e espera sair da tela de login. */
      entrar(usuario?: string, senha?: string): Chainable<void>
      /** Troca a equipe em administração pelo seletor da navbar. */
      trocarEquipe(nome: string): Chainable<void>
      /** Abre o menu da conta e sai. */
      sair(): Chainable<void>
    }
  }
}

Cypress.Commands.add('entrar', (usuario = 'walace', senha = 'confrontos') => {
  cy.visit('/login')
  cy.get('[data-cy=login-usuario]').clear().type(usuario)
  cy.get('[data-cy=login-senha]').clear().type(senha)
  cy.get('[data-cy=login-enviar]').click()
  cy.location('pathname').should('not.eq', '/login')
})

Cypress.Commands.add('trocarEquipe', (nome: string) => {
  cy.get('[data-target=menu-equipes]').click()
  cy.contains('#menu-equipes a', nome).click({ force: true })
})

Cypress.Commands.add('sair', () => {
  cy.get('[data-target=menu-conta]').click()
  cy.contains('#menu-conta a', 'Sair').click({ force: true })
  cy.location('pathname').should('eq', '/login')
})

export {}

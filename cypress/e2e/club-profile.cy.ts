describe('Public club profile', () => {
  it('opens without a session and invites the visitor to sign in to challenge', () => {
    cy.visit('/teams/t-soc-01')

    cy.location('pathname').should('eq', '/teams/t-soc-01')
    cy.contains('h1', 'Grêmio Vila Mariana').should('be.visible')
    cy.contains('a', 'Sign in to challenge').should('be.visible')
    cy.get('[data-cy=edit-team]').should('not.exist')
  })

  it('navigates through the club tabs', () => {
    cy.visit('/teams/t-soc-01')

    cy.get('[data-cy=tab-roster]').click()
    cy.contains('athletes signed').should('be.visible')

    cy.get('[data-cy=tab-stats]').click()
    cy.contains('Record').should('be.visible')
    cy.contains('Biggest wins').should('be.visible')
    cy.contains('Worst losses').should('be.visible')

    cy.get('[data-cy=tab-reviews]').click()
    cy.contains('Sign in to review a team').should('be.visible')

    cy.get('[data-cy=tab-matches]').click()
    cy.contains('Upcoming matches').should('be.visible')
    cy.contains('History').should('be.visible')
  })

  it('keeps the tab in the URL', () => {
    cy.visit('/teams/t-soc-01')
    cy.get('[data-cy=tab-roster]').click()

    cy.location('search').should('contain', 'tab=roster')
    cy.reload()
    cy.get('[data-cy=tab-roster]').should('have.attr', 'aria-current', 'true')
  })

  it('shows edit and hides challenge for the owner', () => {
    cy.signIn()
    cy.visit('/teams/t-soc-01')

    cy.get('[data-cy=edit-team]').should('be.visible')
    cy.get('[data-cy=challenge-team]').should('not.exist')
  })

  it('shows challenge and hides edit for an authenticated visitor', () => {
    cy.signIn('bruno')
    cy.visit('/teams/t-soc-01')

    cy.get('[data-cy=challenge-team]').should('be.visible')
    cy.get('[data-cy=edit-team]').should('not.exist')
  })

  it('lets only the owner open the edit screen', () => {
    cy.signIn('bruno')
    cy.visit('/teams/t-soc-01/edit', { failOnStatusCode: false })

    cy.contains('responsible manager').should('be.visible')
  })

  it('falls back to a handled error for an unknown team', () => {
    cy.visit('/teams/does-not-exist', { failOnStatusCode: false })

    cy.contains('Team not found').should('be.visible')
  })

  it('makes the roster editable only for the owner', () => {
    cy.signIn()
    cy.visit('/teams/t-soc-01?tab=roster')
    cy.contains('button', 'Sign athlete').should('be.visible')

    cy.signOut()
    cy.visit('/teams/t-soc-01?tab=roster')
    cy.contains('button', 'Sign athlete').should('not.exist')
  })
})

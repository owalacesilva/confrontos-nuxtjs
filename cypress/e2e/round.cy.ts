describe('Competition center', () => {
  beforeEach(() => {
    cy.signIn()
    cy.visit('/round')
  })

  it('opens on the current round of the active team competition', () => {
    cy.contains('h1', 'Round 7 Fixtures').should('be.visible')
    cy.get('[data-cy=round-indicator]').should('contain.text', 'current')
    cy.contains("Your team's fixture").should('be.visible')
  })

  it('navigates between rounds and respects the competition bounds', () => {
    cy.get('[data-cy=next-round]').click()
    cy.get('[data-cy=round-indicator]').should('contain.text', '8')

    cy.get('[data-cy=previous-round]').click()
    cy.get('[data-cy=round-indicator]').should('contain.text', '7')

    // Back to the first round: the previous button has to lock.
    Cypress._.times(6, () => cy.get('[data-cy=previous-round]').click())
    cy.get('[data-cy=round-indicator]').should('contain.text', '1')
    cy.get('[data-cy=previous-round]').should('be.disabled')

    // And forward to the last one: so does the next button.
    Cypress._.times(9, () => cy.get('[data-cy=next-round]').click())
    cy.get('[data-cy=round-indicator]').should('contain.text', '10')
    cy.get('[data-cy=next-round]').should('be.disabled')
  })

  it('shows the standings with a draw column for soccer', () => {
    cy.get('table.standings thead').should('contain.text', 'GF')
    cy.get('table.standings thead th[title=Draws]').should('exist')
    cy.get('table.standings tbody tr').should('have.length', 6)
    cy.get('table.standings tr.my-team').should('contain.text', 'Grêmio Vila Mariana')
  })

  it('hides the draw column for volleyball and swaps the score unit', () => {
    cy.switchTeam('Vila Mariana Volleyball')

    cy.contains('Confrontos Volleyball League').should('be.visible')
    cy.get('table.standings thead th[title=Draws]').should('not.exist')
    cy.get('table.standings thead').should('contain.text', 'SW')
    cy.get('table.standings tbody tr').should('have.length', 4)
  })

  it('publishes the tiebreakers for the user', () => {
    cy.contains('Tiebreakers').should('be.visible')
    cy.contains('Goal difference').should('be.visible')
  })

  it('follows the live score without reloading the page', () => {
    cy.get('.tag.live').should('exist')
    cy.contains('button', 'Refresh').click()
    cy.contains('Updated at').should('be.visible')
  })
})

describe('Matchmaking: challenging and answering', () => {
  it('shows how many challenges await an answer in the header', () => {
    cy.signIn()

    cy.get('.pending-badge').first().should('contain.text', '2')
  })

  it('sends a challenge from the radar', () => {
    cy.signIn()
    cy.visit('/radar')

    cy.get('#filter-search').type('Tatuapé')
    cy.get('[data-cy=team-card]').should('have.length', 1)
    cy.get('[data-cy=challenge-team]').click()

    cy.get('[data-cy=challenge-modal]').should('be.visible')
    cy.get('[data-cy=challenge-date]').type('2027-03-20T10:00')
    cy.get('[data-cy=challenge-send]').click()

    cy.visit('/challenges')
    cy.contains('button', 'Sent').click()
    cy.get('[data-cy=challenge]').should('contain.text', 'Tatuapé Football Club')
  })

  it('refuses a challenge dated in the past', () => {
    cy.signIn()
    cy.visit('/radar')

    cy.get('#filter-search').type('Tatuapé')
    cy.get('[data-cy=challenge-team]').click()
    cy.get('[data-cy=challenge-date]').type('2020-01-10T10:00')
    cy.get('[data-cy=challenge-send]').click()

    cy.contains('The friendly must be scheduled in the future.').should('be.visible')
    cy.get('[data-cy=challenge-modal]').should('be.visible')
  })

  it('accepting a received challenge creates the friendly and clears the inbox', () => {
    cy.signIn()
    cy.visit('/challenges')

    cy.get('[data-cy=challenge]').should('have.length', 2)
    cy.get('[data-cy=challenge]')
      .contains('Atlético Pinheiros')
      .parents('[data-cy=challenge]')
      .find('[data-cy=challenge-accept]')
      .click()

    cy.get('[data-cy=challenge]').should('have.length', 1)

    cy.contains('button', 'History').click()
    cy.get('[data-cy=challenge]')
      .should('contain.text', 'Atlético Pinheiros')
      .and('contain.text', 'Friendly scheduled from this challenge.')

    // The friendly shows up on the club schedule.
    cy.visit('/teams/t-soc-01?tab=matches')
    cy.contains('Upcoming matches').parent().should('contain.text', 'Atlético Pinheiros')
  })

  it('declining a challenge moves the invitation to the history with its reason', () => {
    cy.signIn()
    cy.visit('/challenges')

    cy.get('[data-cy=challenge]')
      .contains('Atlético Pinheiros')
      .parents('[data-cy=challenge]')
      .find('[data-cy=challenge-decline]')
      .click()

    cy.get('#decline-reason').type('League fixture that week.')
    cy.contains('button', 'Confirm decline').click()

    cy.get('[data-cy=challenge]').should('have.length', 1)
    cy.contains('button', 'History').click()
    cy.get('[data-cy=challenge]').should('contain.text', 'League fixture that week.')
  })

  it('shows a dedicated state for an empty inbox', () => {
    cy.signIn('rookie')
    cy.visit('/challenges')

    cy.contains('No challenge awaiting your answer').should('be.visible')
  })
})

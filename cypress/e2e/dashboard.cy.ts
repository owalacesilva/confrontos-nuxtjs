describe('Multi-team management', () => {
  it('lists the manager teams across the three sports', () => {
    cy.signIn()

    cy.get('[data-cy=team-card]').should('have.length', 3)
    cy.get('[data-cy=team-card][data-sport=soccer]').should('have.length', 1)
    cy.get('[data-cy=team-card][data-sport=volleyball]').should('have.length', 1)
    cy.get('[data-cy=team-card][data-sport=basketball]').should('have.length', 1)
  })

  it('filters the dashboard by sport', () => {
    cy.signIn()

    cy.get('#dashboard-sport').select('volleyball')
    cy.get('[data-cy=team-card]').should('have.length', 1)
    cy.get('[data-cy=team-card]').should('have.attr', 'data-sport', 'volleyball')

    cy.get('#dashboard-sport').select('')
    cy.get('[data-cy=team-card]').should('have.length', 3)
  })

  it('shows the empty state with an invitation to create the first team', () => {
    cy.signIn('rookie')

    cy.contains('You have no teams yet').should('be.visible')
    cy.contains('a', 'Create my first team').should('have.attr', 'href', '/teams/new')
    cy.get('[data-cy=team-card]').should('not.exist')
  })

  it('switches the followed competition when the active team changes', () => {
    cy.signIn()
    cy.visit('/round')

    cy.contains('Confrontos Soccer League').should('be.visible')

    cy.switchTeam('Vila Mariana Hoops')

    cy.contains('Confrontos Basketball League').should('be.visible')
    cy.contains('Confrontos Soccer League').should('not.exist')
  })

  it('registers a team by walking through the form steps', () => {
    cy.signIn()
    cy.visit('/teams/new')

    // Step 1 does not advance without a name and a founding date.
    cy.contains('button', 'Continue').click()
    cy.contains('The official name needs at least 3 characters.').should('be.visible')

    cy.get('#team-name').type('Ipiranga Sports Club')
    cy.get('#team-founded').type('2015-04-10')
    cy.contains('button', 'Continue').click()

    // Step 2: segmentation.
    cy.get('#team-sport').select('basketball')
    cy.get('#team-category').select('adult')
    cy.contains('button', 'Continue').click()

    // Step 3: region.
    cy.get('#team-neighborhood').type('Ipiranga')
    cy.get('#team-city').type('São Paulo')
    cy.get('#team-state').type('SP')
    cy.contains('button', 'Continue').click()

    // Step 4: home ground.
    cy.contains('button', 'Continue').click()

    // The review step keeps what was entered and finishes the flow.
    cy.contains('Ipiranga Sports Club').should('be.visible')
    cy.contains('button', 'Create team').click()

    cy.contains('h1', 'Ipiranga Sports Club').should('be.visible')
    cy.visit('/dashboard')
    cy.get('[data-cy=team-card]').should('have.length', 4)
  })

  it('keeps already typed data when going back one step', () => {
    cy.signIn()
    cy.visit('/teams/new')

    cy.get('#team-name').type('Test Club')
    cy.get('#team-founded').type('2019-01-01')
    cy.contains('button', 'Continue').click()
    cy.contains('button', 'Back').click()

    cy.get('#team-name').should('have.value', 'Test Club')
    cy.get('#team-founded').should('have.value', '2019-01-01')
  })
})

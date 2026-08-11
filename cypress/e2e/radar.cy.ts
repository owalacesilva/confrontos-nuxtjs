describe('Opponent radar', () => {
  beforeEach(() => {
    cy.signIn()
    cy.visit('/radar')
  })

  it('lists teams without including the team being managed', () => {
    cy.get('[data-cy=team-card]').should('have.length.greaterThan', 0)
    cy.get('[data-cy=team-name]').each((element) => {
      expect(element.text().trim()).not.to.eq('Grêmio Vila Mariana')
    })
  })

  it('does not leak another sport through the sport filter', () => {
    cy.get('#filter-sport').select('volleyball')

    cy.get('[data-cy=team-card]').should('have.length.greaterThan', 0)
    cy.get('[data-cy=team-card]').each((card) => {
      expect(card.attr('data-sport')).to.eq('volleyball')
    })
  })

  it('searches by name ignoring accents', () => {
    cy.get('#filter-search').type('tatuape')

    cy.get('[data-cy=team-card]').should('have.length', 1)
    cy.get('[data-cy=team-name]').should('contain.text', 'Tatuapé')
  })

  it('keeps the filters in the URL and restores them on reload', () => {
    cy.get('#filter-sport').select('basketball')
    cy.get('#filter-state').select('RJ')

    cy.location('search').should('contain', 'sport=basketball')
    cy.location('search').should('contain', 'state=RJ')

    cy.reload()

    cy.get('#filter-sport').should('have.value', 'basketball')
    cy.get('#filter-state').should('have.value', 'RJ')
    cy.get('[data-cy=team-card]').each((card) => {
      expect(card.attr('data-sport')).to.eq('basketball')
    })
  })

  it('shows the empty state with a suggestion when nothing matches', () => {
    cy.get('#filter-sport').select('volleyball')
    cy.get('#filter-search').type('bulldogs')

    cy.contains('No team found').should('be.visible')
    cy.get('[data-cy=team-card]').should('not.exist')
  })

  it('brings the full list back when the filters are cleared', () => {
    cy.get('#filter-sport').select('volleyball')
    cy.get('[data-cy=team-card]').then((filtered) => {
      const filteredCount = filtered.length

      cy.contains('button', 'Clear').click()
      cy.location('search').should('not.contain', 'sport')
      cy.get('[data-cy=team-card]').should('have.length.greaterThan', filteredCount)
    })
  })
})

describe('Welcome page', () => {
  it('shows the welcome heading', () => {
    cy.visit('/')
    cy.get('h1').should('contain.text', 'Confrontos')
  })
})

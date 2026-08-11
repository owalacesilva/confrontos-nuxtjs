describe('Matchmaking: desafiar e responder', () => {
  it('mostra no cabeçalho o número de desafios aguardando resposta', () => {
    cy.entrar()

    cy.get('.badge-pendencias').first().should('contain.text', '2')
  })

  it('envia um desafio a partir do radar', () => {
    cy.entrar()
    cy.visit('/radar')

    cy.get('#filtro-busca').type('Tatuapé')
    cy.get('[data-cy=card-equipe]').should('have.length', 1)
    cy.get('[data-cy=btn-desafiar]').click()

    cy.get('[data-cy=modal-desafio]').should('be.visible')
    cy.get('[data-cy=desafio-data]').type('2027-03-20T10:00')
    cy.get('[data-cy=desafio-enviar]').click()

    cy.visit('/desafios')
    cy.contains('button', 'Enviados').click()
    cy.get('[data-cy=desafio]').should('contain.text', 'Tatuapé Futebol Clube')
  })

  it('recusa desafio com data no passado', () => {
    cy.entrar()
    cy.visit('/radar')

    cy.get('#filtro-busca').type('Tatuapé')
    cy.get('[data-cy=btn-desafiar]').click()
    cy.get('[data-cy=desafio-data]').type('2020-01-10T10:00')
    cy.get('[data-cy=desafio-enviar]').click()

    cy.contains('A data do amistoso precisa estar no futuro.').should('be.visible')
    cy.get('[data-cy=modal-desafio]').should('be.visible')
  })

  it('aceitar um desafio recebido gera o amistoso e limpa a caixa de entrada', () => {
    cy.entrar()
    cy.visit('/desafios')

    cy.get('[data-cy=desafio]').should('have.length', 2)
    cy.get('[data-cy=desafio]')
      .contains('Atlético Pinheiros')
      .parents('[data-cy=desafio]')
      .find('[data-cy=desafio-aceitar]')
      .click()

    cy.get('[data-cy=desafio]').should('have.length', 1)

    cy.contains('button', 'Histórico').click()
    cy.get('[data-cy=desafio]')
      .should('contain.text', 'Atlético Pinheiros')
      .and('contain.text', 'Amistoso agendado a partir deste desafio.')

    // O amistoso aparece na agenda do clube.
    cy.visit('/times/e-fut-01?aba=confrontos')
    cy.contains('Próximas partidas')
      .parent()
      .should('contain.text', 'Atlético Pinheiros')
  })

  it('recusar um desafio move o convite para o histórico com o motivo', () => {
    cy.entrar()
    cy.visit('/desafios')

    cy.get('[data-cy=desafio]')
      .contains('Atlético Pinheiros')
      .parents('[data-cy=desafio]')
      .find('[data-cy=desafio-recusar]')
      .click()

    cy.get('#motivo-recusa').type('Semana de jogo da liga.')
    cy.contains('button', 'Confirmar recusa').click()

    cy.get('[data-cy=desafio]').should('have.length', 1)
    cy.contains('button', 'Histórico').click()
    cy.get('[data-cy=desafio]').should('contain.text', 'Semana de jogo da liga.')
  })

  it('caixa de entrada vazia mostra estado próprio', () => {
    cy.entrar('novato')
    cy.visit('/desafios')

    cy.contains('Nenhum desafio aguardando resposta').should('be.visible')
  })
})

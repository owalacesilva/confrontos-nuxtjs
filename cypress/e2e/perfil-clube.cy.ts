describe('Perfil público do clube', () => {
  it('abre sem sessão e convida o visitante a entrar para desafiar', () => {
    cy.visit('/times/e-fut-01')

    cy.location('pathname').should('eq', '/times/e-fut-01')
    cy.contains('h1', 'Grêmio Vila Mariana').should('be.visible')
    cy.contains('a', 'Entrar para desafiar').should('be.visible')
    cy.get('[data-cy=btn-editar]').should('not.exist')
  })

  it('navega pelas abas do clube', () => {
    cy.visit('/times/e-fut-01')

    cy.get('[data-cy=aba-elenco]').click()
    cy.contains('atletas vinculados').should('be.visible')

    cy.get('[data-cy=aba-estatisticas]').click()
    cy.contains('Retrospecto').should('be.visible')
    cy.contains('Maiores vitórias').should('be.visible')
    cy.contains('Piores derrotas').should('be.visible')

    cy.get('[data-cy=aba-avaliacoes]').click()
    cy.contains('Entre na sua conta para avaliar').should('be.visible')

    cy.get('[data-cy=aba-confrontos]').click()
    cy.contains('Próximas partidas').should('be.visible')
    cy.contains('Histórico').should('be.visible')
  })

  it('guarda a aba na URL', () => {
    cy.visit('/times/e-fut-01')
    cy.get('[data-cy=aba-elenco]').click()

    cy.location('search').should('contain', 'aba=elenco')
    cy.reload()
    cy.get('[data-cy=aba-elenco]').should('have.attr', 'aria-current', 'true')
  })

  it('dono vê editar e não vê desafiar', () => {
    cy.entrar()
    cy.visit('/times/e-fut-01')

    cy.get('[data-cy=btn-editar]').should('be.visible')
    cy.get('[data-cy=btn-desafiar]').should('not.exist')
  })

  it('visitante autenticado vê desafiar e não vê editar', () => {
    cy.entrar('bruno')
    cy.visit('/times/e-fut-01')

    cy.get('[data-cy=btn-desafiar]').should('be.visible')
    cy.get('[data-cy=btn-editar]').should('not.exist')
  })

  it('só o dono consegue abrir a edição', () => {
    cy.entrar('bruno')
    cy.visit('/times/e-fut-01/editar', { failOnStatusCode: false })

    cy.contains('cartola responsável').should('be.visible')
  })

  it('equipe inexistente cai em erro tratado', () => {
    cy.visit('/times/nao-existe', { failOnStatusCode: false })

    cy.contains('Equipe não encontrada').should('be.visible')
  })

  it('elenco só é editável pelo dono', () => {
    cy.entrar()
    cy.visit('/times/e-fut-01?aba=elenco')
    cy.contains('button', 'Vincular atleta').should('be.visible')

    cy.sair()
    cy.visit('/times/e-fut-01?aba=elenco')
    cy.contains('button', 'Vincular atleta').should('not.exist')
  })
})

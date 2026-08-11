describe('Acesso e sessão do cartola', () => {
  it('não autentica com campos vazios', () => {
    cy.visit('/login')
    cy.get('[data-cy=login-enviar]').click()

    cy.contains('Informe seu usuário.').should('be.visible')
    cy.contains('Informe sua senha.').should('be.visible')
    cy.location('pathname').should('eq', '/login')
  })

  it('credencial inválida mostra erro e preserva o usuário digitado', () => {
    cy.visit('/login')
    cy.get('[data-cy=login-usuario]').type('walace')
    cy.get('[data-cy=login-senha]').type('senha-errada')
    cy.get('[data-cy=login-enviar]').click()

    cy.get('[data-cy=login-erro]').should('contain.text', 'inválidos')
    cy.get('[data-cy=login-usuario]').should('have.value', 'walace')
    cy.get('[data-cy=login-senha]').should('have.value', '')
    cy.location('pathname').should('eq', '/login')
  })

  it('entra e abre o painel do cartola', () => {
    cy.entrar()

    cy.location('pathname').should('eq', '/painel')
    cy.contains('h1', 'Painel Geral').should('be.visible')
  })

  it('rota protegida manda para o login e devolve ao destino original', () => {
    cy.visit('/rodada')

    cy.location('pathname').should('eq', '/login')
    cy.location('search').should('contain', 'redirecionar')

    cy.get('[data-cy=login-usuario]').type('walace')
    cy.get('[data-cy=login-senha]').type('confrontos')
    cy.get('[data-cy=login-enviar]').click()

    cy.location('pathname').should('eq', '/rodada')
  })

  it('mantém a sessão ao recarregar a página', () => {
    cy.entrar()
    cy.reload()

    cy.location('pathname').should('eq', '/painel')
    cy.contains('h1', 'Painel Geral').should('be.visible')
  })

  it('sair encerra a sessão e volta a bloquear as rotas protegidas', () => {
    cy.entrar()
    cy.sair()

    cy.visit('/painel')
    cy.location('pathname').should('eq', '/login')
  })

  it('cartola autenticado não fica na tela de login', () => {
    cy.entrar()
    cy.visit('/login')

    cy.location('pathname').should('eq', '/painel')
  })
})

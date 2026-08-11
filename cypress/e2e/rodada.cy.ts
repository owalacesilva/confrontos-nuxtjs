describe('Central de competições', () => {
  beforeEach(() => {
    cy.entrar()
    cy.visit('/rodada')
  })

  it('abre na rodada atual da competição da equipe ativa', () => {
    cy.contains('h1', 'Jogos da Rodada 7').should('be.visible')
    cy.get('[data-cy=rodada-indicador]').should('contain.text', 'atual')
    cy.contains('Jogo da sua equipe').should('be.visible')
  })

  it('navega entre rodadas e respeita os limites da competição', () => {
    cy.get('[data-cy=rodada-proxima]').click()
    cy.get('[data-cy=rodada-indicador]').should('contain.text', '8')

    cy.get('[data-cy=rodada-anterior]').click()
    cy.get('[data-cy=rodada-indicador]').should('contain.text', '7')

    // Volta até a primeira rodada: o botão de anterior precisa travar.
    Cypress._.times(6, () => cy.get('[data-cy=rodada-anterior]').click())
    cy.get('[data-cy=rodada-indicador]').should('contain.text', '1')
    cy.get('[data-cy=rodada-anterior]').should('be.disabled')

    // E até a última: o de próxima também.
    Cypress._.times(9, () => cy.get('[data-cy=rodada-proxima]').click())
    cy.get('[data-cy=rodada-indicador]').should('contain.text', '10')
    cy.get('[data-cy=rodada-proxima]').should('be.disabled')
  })

  it('mostra a classificação com coluna de empate no futebol', () => {
    cy.get('table.classificacao thead').should('contain.text', 'GP')
    cy.get('table.classificacao thead th[title=Empates]').should('exist')
    cy.get('table.classificacao tbody tr').should('have.length', 6)
    cy.get('table.classificacao tr.minha-equipe').should('contain.text', 'Grêmio Vila Mariana')
  })

  it('vôlei não exibe coluna de empate e troca a unidade do placar', () => {
    cy.trocarEquipe('Vila Mariana Vôlei')

    cy.contains('Liga Confrontos de Vôlei').should('be.visible')
    cy.get('table.classificacao thead th[title=Empates]').should('not.exist')
    cy.get('table.classificacao thead').should('contain.text', 'SP')
    cy.get('table.classificacao tbody tr').should('have.length', 4)
  })

  it('publica os critérios de desempate para o usuário', () => {
    cy.contains('Critérios de desempate').should('be.visible')
    cy.contains('Saldo de gols').should('be.visible')
  })

  it('acompanha placar ao vivo sem recarregar a página', () => {
    cy.get('.etiqueta.ao-vivo').should('exist')
    cy.contains('button', 'Atualizar').click()
    cy.contains('Atualizado às').should('be.visible')
  })
})

describe('Gestão multiequipes', () => {
  it('lista as equipes do cartola nas três modalidades', () => {
    cy.entrar()

    cy.get('[data-cy=card-equipe]').should('have.length', 3)
    cy.get('[data-cy=card-equipe][data-modalidade=futebol]').should('have.length', 1)
    cy.get('[data-cy=card-equipe][data-modalidade=volei]').should('have.length', 1)
    cy.get('[data-cy=card-equipe][data-modalidade=basquete]').should('have.length', 1)
  })

  it('filtra o painel por modalidade', () => {
    cy.entrar()

    cy.get('#painel-modalidade').select('volei')
    cy.get('[data-cy=card-equipe]').should('have.length', 1)
    cy.get('[data-cy=card-equipe]').should('have.attr', 'data-modalidade', 'volei')

    cy.get('#painel-modalidade').select('')
    cy.get('[data-cy=card-equipe]').should('have.length', 3)
  })

  it('cartola sem equipes vê o estado vazio com convite para criar a primeira', () => {
    cy.entrar('novato')

    cy.contains('Você ainda não tem equipes').should('be.visible')
    cy.contains('a', 'Criar minha primeira equipe').should('have.attr', 'href', '/times/nova')
    cy.get('[data-cy=card-equipe]').should('not.exist')
  })

  it('trocar a equipe ativa troca a competição acompanhada', () => {
    cy.entrar()
    cy.visit('/rodada')

    cy.contains('Liga Confrontos de Futebol').should('be.visible')

    cy.trocarEquipe('Vila Mariana Hoops')

    cy.contains('Liga Confrontos de Basquete').should('be.visible')
    cy.contains('Liga Confrontos de Futebol').should('not.exist')
  })

  it('cadastra uma equipe percorrendo as etapas do formulário', () => {
    cy.entrar()
    cy.visit('/times/nova')

    // Etapa 1 não avança sem nome nem fundação.
    cy.contains('button', 'Continuar').click()
    cy.contains('O nome oficial precisa ter ao menos 3 caracteres.').should('be.visible')

    cy.get('#equipe-nome').type('Ipiranga Esporte Clube')
    cy.get('#equipe-fundacao').type('2015-04-10')
    cy.contains('button', 'Continuar').click()

    // Etapa 2: segmentação.
    cy.get('#equipe-modalidade').select('basquete')
    cy.get('#equipe-categoria').select('adulto')
    cy.contains('button', 'Continuar').click()

    // Etapa 3: região.
    cy.get('#equipe-bairro').type('Ipiranga')
    cy.get('#equipe-cidade').type('São Paulo')
    cy.get('#equipe-uf').type('SP')
    cy.contains('button', 'Continuar').click()

    // Etapa 4: mando de jogo.
    cy.contains('button', 'Continuar').click()

    // Revisão mantém o que foi preenchido e conclui.
    cy.contains('Ipiranga Esporte Clube').should('be.visible')
    cy.contains('button', 'Criar equipe').click()

    cy.contains('h1', 'Ipiranga Esporte Clube').should('be.visible')
    cy.visit('/painel')
    cy.get('[data-cy=card-equipe]').should('have.length', 4)
  })

  it('voltar uma etapa preserva os dados já digitados', () => {
    cy.entrar()
    cy.visit('/times/nova')

    cy.get('#equipe-nome').type('Clube Teste')
    cy.get('#equipe-fundacao').type('2019-01-01')
    cy.contains('button', 'Continuar').click()
    cy.contains('button', 'Voltar').click()

    cy.get('#equipe-nome').should('have.value', 'Clube Teste')
    cy.get('#equipe-fundacao').should('have.value', '2019-01-01')
  })
})

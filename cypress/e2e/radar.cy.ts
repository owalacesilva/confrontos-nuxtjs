describe('Radar de oponentes', () => {
  beforeEach(() => {
    cy.entrar()
    cy.visit('/radar')
  })

  it('lista equipes sem incluir a própria equipe em administração', () => {
    cy.get('[data-cy=card-equipe]').should('have.length.greaterThan', 0)
    cy.get('[data-cy=nome-equipe]').each((elemento) => {
      expect(elemento.text().trim()).not.to.eq('Grêmio Vila Mariana')
    })
  })

  it('filtro de modalidade não deixa vazar outro esporte', () => {
    cy.get('#filtro-modalidade').select('volei')

    cy.get('[data-cy=card-equipe]').should('have.length.greaterThan', 0)
    cy.get('[data-cy=card-equipe]').each((card) => {
      expect(card.attr('data-modalidade')).to.eq('volei')
    })
  })

  it('busca por nome ignora acento', () => {
    cy.get('#filtro-busca').type('tatuape')

    cy.get('[data-cy=card-equipe]').should('have.length', 1)
    cy.get('[data-cy=nome-equipe]').should('contain.text', 'Tatuapé')
  })

  it('mantém os filtros na URL e os restaura ao recarregar', () => {
    cy.get('#filtro-modalidade').select('basquete')
    cy.get('#filtro-uf').select('RJ')

    cy.location('search').should('contain', 'modalidade=basquete')
    cy.location('search').should('contain', 'uf=RJ')

    cy.reload()

    cy.get('#filtro-modalidade').should('have.value', 'basquete')
    cy.get('#filtro-uf').should('have.value', 'RJ')
    cy.get('[data-cy=card-equipe]').each((card) => {
      expect(card.attr('data-modalidade')).to.eq('basquete')
    })
  })

  it('combinação sem resultado mostra estado vazio com sugestão', () => {
    cy.get('#filtro-modalidade').select('volei')
    cy.get('#filtro-busca').type('bulldogs')

    cy.contains('Nenhuma equipe encontrada').should('be.visible')
    cy.get('[data-cy=card-equipe]').should('not.exist')
  })

  it('limpar filtros devolve a lista completa', () => {
    cy.get('#filtro-modalidade').select('volei')
    cy.get('[data-cy=card-equipe]').then((filtradas) => {
      const quantidadeFiltrada = filtradas.length

      cy.contains('button', 'Limpar').click()
      cy.location('search').should('not.contain', 'modalidade')
      cy.get('[data-cy=card-equipe]').should('have.length.greaterThan', quantidadeFiltrada)
    })
  })
})

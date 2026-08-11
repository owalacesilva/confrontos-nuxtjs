import { mount } from '@vue/test-utils'
import BrasaoEquipe from '~/components/BrasaoEquipe.vue'
import ChipModalidade from '~/components/ChipModalidade.vue'
import EstadoVazio from '~/components/EstadoVazio.vue'
import EstrelasNota from '~/components/EstrelasNota.vue'
import type { Equipe } from '~/types'

function equipe(extras: Partial<Equipe> = {}): Equipe {
  return {
    id: 'e-01',
    nome: 'Grêmio Vila Mariana',
    brasaoUrl: null,
    cores: { primaria: '#0b3d91', secundaria: '#ffffff' },
    fundacao: '2014-03-12',
    cartolaId: 'c-01',
    modalidade: 'futebol',
    sexo: 'masculino',
    categoria: 'adulto',
    estilo: 'competitivo',
    regiao: { bairro: 'Vila Mariana', cidade: 'São Paulo', uf: 'SP' },
    localId: 'l-01',
    ...extras,
  }
}

describe('BrasaoEquipe', () => {
  it('sem imagem cadastrada mostra as iniciais, não uma imagem quebrada', () => {
    const wrapper = mount(BrasaoEquipe, { props: { equipe: equipe() } })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('GV')
    expect(wrapper.find('[role="img"]').attributes('aria-label')).toContain('Grêmio Vila Mariana')
  })

  it('com brasão enviado renderiza a imagem com alt', () => {
    const wrapper = mount(BrasaoEquipe, {
      props: { equipe: equipe({ brasaoUrl: 'data:image/png;base64,AAA' }) },
    })

    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('alt')).toBe('Brasão do Grêmio Vila Mariana')
  })

  it('respeita o tamanho pedido', () => {
    const wrapper = mount(BrasaoEquipe, { props: { equipe: equipe(), tamanho: 88 } })

    expect(wrapper.attributes('style')).toContain('88px')
  })
})

describe('ChipModalidade', () => {
  it('usa rótulo, ícone e classe de cada modalidade', () => {
    const futebol = mount(ChipModalidade, { props: { modalidade: 'futebol' } })
    const volei = mount(ChipModalidade, { props: { modalidade: 'volei' } })
    const basquete = mount(ChipModalidade, { props: { modalidade: 'basquete' } })

    expect(futebol.text()).toContain('Futebol')
    expect(futebol.classes()).toContain('futebol')
    expect(futebol.find('i').text()).toBe('sports_soccer')

    expect(volei.text()).toContain('Vôlei')
    expect(volei.find('i').text()).toBe('sports_volleyball')

    expect(basquete.text()).toContain('Basquete')
    expect(basquete.classes()).toContain('basquete')
  })
})

describe('EstadoVazio', () => {
  it('mostra título, descrição e ação do slot', () => {
    const wrapper = mount(EstadoVazio, {
      props: { titulo: 'Sem equipes', descricao: 'Crie a primeira', icone: 'shield' },
      slots: { default: '<button>Criar</button>' },
    })

    expect(wrapper.text()).toContain('Sem equipes')
    expect(wrapper.text()).toContain('Crie a primeira')
    expect(wrapper.find('i').text()).toBe('shield')
    expect(wrapper.find('button').text()).toBe('Criar')
  })

  it('sem slot não renderiza área de ação', () => {
    const wrapper = mount(EstadoVazio, { props: { titulo: 'Vazio' } })

    expect(wrapper.find('button').exists()).toBe(false)
  })
})

describe('EstrelasNota', () => {
  it('preenche estrelas conforme a nota arredondada', () => {
    const wrapper = mount(EstrelasNota, { props: { nota: 4.3 } })

    expect(wrapper.text()).toBe('★★★★☆')
    expect(wrapper.attributes('aria-label')).toBe('Nota 4.3 de 5')
  })

  it('nota nula não mostra estrela cheia e avisa a ausência', () => {
    const wrapper = mount(EstrelasNota, { props: { nota: null } })

    expect(wrapper.text()).toBe('☆☆☆☆☆')
    expect(wrapper.attributes('aria-label')).toBe('Sem avaliações')
  })
})

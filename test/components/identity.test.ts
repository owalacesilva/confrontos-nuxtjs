import { mount } from '@vue/test-utils'
import EmptyState from '~/components/EmptyState.vue'
import RatingStars from '~/components/RatingStars.vue'
import SportChip from '~/components/SportChip.vue'
import TeamCrest from '~/components/TeamCrest.vue'
import type { Team } from '~/types'

function team(extras: Partial<Team> = {}): Team {
  return {
    id: 't-soc-01',
    name: 'Grêmio Vila Mariana',
    crestUrl: null,
    colors: { primary: '#0b3d91', secondary: '#ffffff' },
    foundedOn: '2014-03-12',
    managerId: 'm-01',
    sport: 'soccer',
    gender: 'male',
    category: 'adult',
    style: 'competitive',
    region: { neighborhood: 'Vila Mariana', city: 'São Paulo', state: 'SP' },
    venueId: 'v-01',
    ...extras,
  }
}

describe('TeamCrest', () => {
  it('shows initials instead of a broken image when no crest is on file', () => {
    const wrapper = mount(TeamCrest, { props: { team: team() } })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('GV')
    expect(wrapper.find('[role="img"]').attributes('aria-label')).toContain('Grêmio Vila Mariana')
  })

  it('renders the uploaded crest with alt text', () => {
    const wrapper = mount(TeamCrest, {
      props: { team: team({ crestUrl: 'data:image/png;base64,AAA' }) },
    })

    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('alt')).toBe('Grêmio Vila Mariana crest')
  })

  it('honors the requested size', () => {
    const wrapper = mount(TeamCrest, { props: { team: team(), size: 88 } })

    expect(wrapper.attributes('style')).toContain('88px')
  })
})

describe('SportChip', () => {
  it('uses each sport label, icon and class', () => {
    const soccer = mount(SportChip, { props: { sport: 'soccer' } })
    const volleyball = mount(SportChip, { props: { sport: 'volleyball' } })
    const basketball = mount(SportChip, { props: { sport: 'basketball' } })

    expect(soccer.text()).toContain('Soccer')
    expect(soccer.classes()).toContain('soccer')
    expect(soccer.find('i').text()).toBe('sports_soccer')

    expect(volleyball.text()).toContain('Volleyball')
    expect(volleyball.find('i').text()).toBe('sports_volleyball')

    expect(basketball.text()).toContain('Basketball')
    expect(basketball.classes()).toContain('basketball')
  })
})

describe('EmptyState', () => {
  it('shows title, description and the slot action', () => {
    const wrapper = mount(EmptyState, {
      props: { title: 'No teams', description: 'Create the first one', icon: 'shield' },
      slots: { default: '<button>Create</button>' },
    })

    expect(wrapper.text()).toContain('No teams')
    expect(wrapper.text()).toContain('Create the first one')
    expect(wrapper.find('i').text()).toBe('shield')
    expect(wrapper.find('button').text()).toBe('Create')
  })

  it('renders no action area without a slot', () => {
    const wrapper = mount(EmptyState, { props: { title: 'Empty' } })

    expect(wrapper.find('button').exists()).toBe(false)
  })
})

describe('RatingStars', () => {
  it('fills stars according to the rounded rating', () => {
    const wrapper = mount(RatingStars, { props: { rating: 4.3 } })

    expect(wrapper.text()).toBe('★★★★☆')
    expect(wrapper.attributes('aria-label')).toBe('Rated 4.3 out of 5')
  })

  it('shows no filled star for a null rating and announces the absence', () => {
    const wrapper = mount(RatingStars, { props: { rating: null } })

    expect(wrapper.text()).toBe('☆☆☆☆☆')
    expect(wrapper.attributes('aria-label')).toBe('No reviews yet')
  })
})

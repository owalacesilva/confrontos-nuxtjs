import { mount } from '@vue/test-utils'
import IndexPage from '../app/pages/index.vue'

describe('IndexPage', () => {
  it('renders the welcome heading', () => {
    const wrapper = mount(IndexPage)
    expect(wrapper.find('h1').text()).toBe('Confrontos')
  })
})

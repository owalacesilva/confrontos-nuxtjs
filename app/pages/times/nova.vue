<script setup lang="ts">
import type { EquipeInput } from '~/types'

useSeoMeta({ title: 'Nova equipe' })

const { criarEquipe } = useEquipes()
const { definirEquipeAtiva } = useEquipeAtiva()
const { avisar } = useNotificacao()

const salvando = ref(false)

async function salvar(input: EquipeInput): Promise<void> {
  salvando.value = true
  try {
    const equipe = await criarEquipe(input)
    // Recém-criada já entra como equipe em administração.
    definirEquipeAtiva(equipe.id)
    avisar(`${equipe.nome} criada com sucesso.`, 'ok')
    await navigateTo(`/times/${equipe.id}`)
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Nova equipe</h1>
        <p>Quatro etapas: identidade, segmentação, região e mando de jogo.</p>
      </div>
      <NuxtLink to="/times" class="btn-flat">
        <i class="material-icons left" aria-hidden="true">arrow_back</i>Meus times
      </NuxtLink>
    </div>

    <FormularioEquipe :salvando="salvando" @salvar="salvar" />
  </div>
</template>

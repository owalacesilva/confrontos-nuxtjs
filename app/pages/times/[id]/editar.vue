<script setup lang="ts">
import type { EquipeInput } from '~/types'

const route = useRoute()
const { buscarEquipe, ehMinha, atualizarEquipe } = useEquipes()
const { avisar } = useNotificacao()

const equipe = computed(() => buscarEquipe(String(route.params.id)))

if (!equipe.value) {
  throw createError({ statusCode: 404, statusMessage: 'Equipe não encontrada', fatal: true })
}

// Editar é privilégio do dono: visitante volta para a vitrine pública.
if (!ehMinha(equipe.value)) {
  throw createError({
    statusCode: 403,
    statusMessage: 'Só o cartola responsável pode editar esta equipe',
    fatal: true,
  })
}

useSeoMeta({ title: () => `Editar ${equipe.value?.nome ?? 'equipe'}` })

const salvando = ref(false)

async function salvar(input: EquipeInput): Promise<void> {
  salvando.value = true
  try {
    const atualizada = await atualizarEquipe(equipe.value!.id, input)
    if (!atualizada) {
      avisar('Não foi possível salvar as alterações.', 'erro')
      return
    }
    avisar('Alterações salvas.', 'ok')
    await navigateTo(`/times/${atualizada.id}`)
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Editar {{ equipe!.nome }}</h1>
        <p>As alterações valem para a vitrine pública, o radar e as competições.</p>
      </div>
      <NuxtLink :to="`/times/${equipe!.id}`" class="btn-flat">
        <i class="material-icons left" aria-hidden="true">arrow_back</i>Voltar ao clube
      </NuxtLink>
    </div>

    <FormularioEquipe :equipe="equipe" :salvando="salvando" @salvar="salvar" />
  </div>
</template>

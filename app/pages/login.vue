<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Entrar' })

const route = useRoute()
const { login } = useAuth()
const { avisar } = useNotificacao()

const username = ref('')
const senha = ref('')
const erros = reactive({ username: '', senha: '' })
const erroCredencial = ref('')
const entrando = ref(false)

async function submeter(): Promise<void> {
  erros.username = username.value.trim() ? '' : 'Informe seu usuário.'
  erros.senha = senha.value ? '' : 'Informe sua senha.'
  erroCredencial.value = ''
  if (erros.username || erros.senha) return

  entrando.value = true
  try {
    const resultado = await login(username.value, senha.value)
    if (!resultado.ok) {
      // Username permanece: só a senha é limpa.
      erroCredencial.value = resultado.erro ?? 'Não foi possível entrar.'
      senha.value = ''
      return
    }
    const destino =
      typeof route.query.redirecionar === 'string' ? route.query.redirecionar : '/painel'
    await navigateTo(destino, { replace: true })
  } finally {
    entrando.value = false
  }
}

function recuperarSenha(): void {
  avisar('Recuperação de senha ainda não disponível nesta versão.', 'info')
}
</script>

<template>
  <div class="cartao-login">
    <div class="card">
      <div class="card-content">
        <h1 class="marca">
          <i class="material-icons" aria-hidden="true">emoji_events</i>
          Confrontos
        </h1>
        <p class="grey-text subtitulo">
          Gerencie suas equipes de futebol, vôlei e basquete e desafie times da sua região.
        </p>

        <form novalidate @submit.prevent="submeter">
          <div class="campo">
            <label class="campo-rotulo" for="login-username">Usuário</label>
            <input
              id="login-username"
              v-model="username"
              data-cy="login-usuario"
              type="text"
              class="browser-default"
              autocomplete="username"
              :aria-invalid="!!erros.username"
              :aria-describedby="erros.username ? 'erro-username' : undefined"
            >
            <span v-if="erros.username" id="erro-username" class="erro-campo">{{ erros.username }}</span>
          </div>

          <div class="campo">
            <label class="campo-rotulo" for="login-senha">Senha</label>
            <input
              id="login-senha"
              v-model="senha"
              data-cy="login-senha"
              type="password"
              class="browser-default"
              autocomplete="current-password"
              :aria-invalid="!!erros.senha"
              :aria-describedby="erros.senha ? 'erro-senha' : undefined"
            >
            <span v-if="erros.senha" id="erro-senha" class="erro-campo">{{ erros.senha }}</span>
          </div>

          <div v-if="erroCredencial" class="aviso-caixa erro" role="alert" data-cy="login-erro">{{ erroCredencial }}</div>

          <button
            type="submit"
            data-cy="login-enviar"
            class="btn btn-large entrar"
            :class="{ desabilitado: entrando }"
            :disabled="entrando"
          >
            <span v-if="entrando">Entrando…</span>
            <span v-else>Entrar</span>
          </button>

          <button type="button" class="btn-flat bloco" @click="recuperarSenha">
            Esqueci minha senha
          </button>
        </form>

        <!-- Sem backend: as credenciais das fixtures ficam à vista de propósito. -->
        <div class="aviso-caixa demo">
          <strong>Acesso de demonstração</strong>
          <p>
            Usuários <code>walace</code> (3 equipes), <code>bruno</code>, <code>carla</code>,
            <code>diego</code>, <code>ana</code> e <code>novato</code> (sem equipes).
            Senha para todos: <code>confrontos</code>.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cartao-login {
  width: 100%;
  max-width: 440px;
}

.marca {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--cor-primaria);
  margin: 0;
}

.marca .material-icons {
  font-size: 32px;
  color: var(--cor-acento);
}

.subtitulo {
  margin: 6px 0 20px;
  font-size: 0.92rem;
}

.campo {
  margin-bottom: 16px;
}

.campo input {
  width: 100%;
  height: 44px;
  border: 1px solid var(--borda);
  border-radius: var(--raio-pequeno);
  padding: 0 12px;
  background: var(--superficie);
}

.entrar {
  width: 100%;
  margin-top: 4px;
}

.bloco {
  display: block;
  width: 100%;
  margin-top: 8px;
}

.demo {
  margin-top: 20px;
  font-size: 0.84rem;
}

.demo p {
  margin: 6px 0 0;
}

.demo code {
  background: rgba(11, 61, 145, 0.1);
  border-radius: 4px;
  padding: 1px 5px;
}
</style>

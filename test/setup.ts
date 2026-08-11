/**
 * Os componentes contam com os auto-imports do Nuxt (`ref`, `computed`, …).
 * O Jest roda fora do Nuxt, então expomos essas APIs no escopo global antes
 * dos testes de componente. Composables de dados continuam fora daqui: quem
 * precisa deles é testado pela lógica pura em app/utils.
 */
/*
 * Nota para quem escrever testes aqui: o babel-jest deste projeto não aceita
 * argumentos de tipo em expressão (`new Map<K, V>()`, `arr.map<T>(…)`).
 * Use anotação na variável — `const m: Map<K, V> = new Map()`.
 */
import { computed, reactive, ref, toRef, watch, watchEffect } from 'vue'

Object.assign(globalThis, { computed, reactive, ref, toRef, watch, watchEffect })

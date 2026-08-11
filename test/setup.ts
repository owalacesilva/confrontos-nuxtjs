/*
 * Note for anyone writing tests here: this project's babel-jest does not accept
 * type arguments in expression position (`new Map<K, V>()`, `arr.map<T>(…)`).
 * Annotate the variable instead — `const m: Map<K, V> = new Map()`.
 */

/**
 * Components rely on Nuxt auto-imports (`ref`, `computed`, …). Jest runs
 * outside Nuxt, so we expose those APIs globally before the component tests.
 * Data composables stay out of here: what needs them is covered by the pure
 * logic in app/utils.
 */
import { computed, reactive, ref, toRef, watch, watchEffect } from 'vue'

Object.assign(globalThis, { computed, reactive, ref, toRef, watch, watchEffect })

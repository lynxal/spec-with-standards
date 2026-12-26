# Components

## Single-file components

- Every component is an SFC with `<script setup lang="ts">`. Don't use the Options API in new
  code.
- Block order: `<script setup>`, then `<template>`, then `<style>` (Vue style guide: top-level
  element order; this profile picks script first, as the scaffold does).
- Styles are scoped (`<style scoped>`) or CSS modules, except in `App.vue` and layout components
  (style guide, essential). In scoped styles, use class selectors, not element selectors (style
  guide, use with caution).

## Names (style guide)

- Component names are multi-word (`DeviceList`, not `List`), except the root `App` (essential).
- Files and names are `PascalCase` (`DeviceListItem.vue`), and components are written `PascalCase`
  in templates.
- Base components start with `Base` (`BaseButton`). Child components that only make sense inside
  a parent start with the parent's name (`DeviceListItem`). Use full words, not abbreviations.
- Components with no content are self-closing in SFC templates (`<DeviceCard />`).

## Props, events and models

- Declare props and emits with types: `defineProps<{ deviceId: string; compact?: boolean }>()`
  and `defineEmits<{ select: [id: string] }>()`. Detailed prop definitions are essential in the
  style guide; type-based declarations satisfy it.
- Give defaults with reactive props destructure (Vue 3.5):
  `const { compact = false } = defineProps<Props>()`. Destructured props stay reactive in the
  template and in `computed`, but pass them to watchers or composables as getters:
  `watch(() => compact, ...)`.
- Props flow down and events flow up. Never mutate a prop. For two-way binding use `defineModel()`.
- Props are `camelCase` in script and `kebab-case` in templates (`device-id="..."`) (style guide:
  prop name casing).
- Don't reach into parents or children (`$parent`, template refs to call child methods) to
  share state. Use props, events, `provide`/`inject` with typed `InjectionKey`s, or a store
  (style guide: implicit parent-child communication).
- Expose a component's methods to its parent only with `defineExpose`, and only when there is no
  props-and-events alternative.
- Use `useTemplateRef('name')` for template refs (Vue 3.5).

```vue
<script setup lang="ts">
const { deviceId, compact = false } = defineProps<{ deviceId: string; compact?: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()
const label = computed(() => (compact ? deviceId.slice(0, 8) : deviceId))
</script>

<template>
  <button type="button" class="device" @click="emit('select', deviceId)">{{ label }}</button>
</template>

<style scoped>
.device { font-weight: 600; }
</style>
```

Sources: https://vuejs.org/style-guide/rules-essential.html,
https://vuejs.org/style-guide/rules-strongly-recommended.html,
https://vuejs.org/style-guide/rules-recommended.html,
https://vuejs.org/style-guide/rules-use-with-caution.html,
https://vuejs.org/guide/components/props.html#reactive-props-destructure,
https://vuejs.org/guide/components/v-model.html, https://vuejs.org/guide/typescript/composition-api.html,
https://vuejs.org/api/composition-api-helpers.html#usetemplateref

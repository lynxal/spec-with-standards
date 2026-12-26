# Templates

## Rules (Vue style guide)

- Every `v-for` has a stable, unique `:key` from the data (an ID), never the array index for lists
  that can change (essential).
- Never put `v-if` and `v-for` on the same element (essential). Filter the list in a `computed`,
  or move `v-if` to a wrapper `<template>`.
- Keep template expressions simple. Move logic into `computed` properties or functions, and keep
  each computed simple (strongly recommended).
- Elements with several attributes put one attribute per line (strongly recommended; Prettier
  handles this).
- Quote attribute values, and use directive shorthands consistently: `:prop`, `@event`, `#slot`
  (strongly recommended).
- Order attributes as the style guide lists them (definition, list rendering, conditionals,
  render modifiers, global awareness, unique attributes, two-way binding, other attributes,
  events, content). `eslint-plugin-vue`'s `vue/attributes-order` rule enforces this.

## Safety

- Use text interpolation (`{{ }}`) for data. `v-html` is not allowed with any data that a user or
  external system can influence. The rule `vue/no-v-html` is on; exceptions use sanitized HTML
  and a disable comment with a reason (see security/vue-security).
- Use semantic elements and accessible attributes in templates (see the web profile's
  accessibility/accessibility). Buttons have `type="button"` unless they submit a form.

Sources: https://vuejs.org/style-guide/rules-essential.html#use-keyed-v-for,
https://vuejs.org/style-guide/rules-essential.html#avoid-v-if-with-v-for,
https://vuejs.org/style-guide/rules-strongly-recommended.html,
https://vuejs.org/style-guide/rules-recommended.html#element-attribute-order,
https://eslint.vuejs.org/rules/attributes-order.html, https://eslint.vuejs.org/rules/no-v-html.html,
https://vuejs.org/guide/best-practices/security.html#html-injection

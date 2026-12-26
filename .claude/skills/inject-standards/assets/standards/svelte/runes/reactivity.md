# Runes and Reactivity

Rules from Svelte's best practices page, plus the rune reference pages.

## `$state`

- Use `$state` only for values that should update the UI or other reactive code. Everything else
  is a plain variable.
- Objects and arrays in `$state` are deeply reactive proxies. For large data that's replaced
  rather than mutated (API responses, for example), use `$state.raw`.

## `$derived`

- Anything computed from other state uses `$derived`, never an `$effect` that assigns to state.
  `$derived(expr)` takes an expression; use `$derived.by(() => ...)` for multi-line logic.
- Treat props as values that change. Values computed from props are `$derived`, otherwise they go
  stale:

```svelte
<script lang="ts">
	let { type }: { type: 'danger' | 'info' } = $props();
	let color = $derived(type === 'danger' ? 'red' : 'green'); // not: let color = type === ...
</script>
```

## `$effect`

- Effects are an escape hatch; avoid them where possible. In particular, don't update state inside
  effects.
- Instead of an effect, use:
  - `{@attach ...}` to sync with an external library on an element
  - an event handler or a function binding to respond to user interaction
  - `$inspect` to log values while debugging
  - `createSubscriber` to observe something outside Svelte
- Effects don't run on the server, so don't wrap their contents in `if (browser)`.
- An effect that starts something (timer, subscription, request) returns a cleanup function.

## Debugging and legacy syntax

- Debug unexpected updates with `$inspect.trace(label)` as the first line of an effect or
  `$derived.by`. Remove it before committing.
- Runes mode only. No `let` implicit reactivity, `$:`, `export let`, `$$props`, `$$restProps`,
  `on:click`, `<slot>`, `<svelte:component>`, `<svelte:self>`, stores for component state, or
  `use:action` in new code. The best practices page lists the replacement for each.

Sources: https://svelte.dev/docs/svelte/best-practices, https://svelte.dev/docs/svelte/$state,
https://svelte.dev/docs/svelte/$derived, https://svelte.dev/docs/svelte/$effect,
https://svelte.dev/docs/svelte/$props, https://svelte.dev/docs/svelte/$inspect,
https://svelte.dev/docs/svelte/@attach

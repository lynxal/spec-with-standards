# Components

## Props and events

- Declare props with a type: `let { deviceId, compact = false }: Props = $props();`. Use
  `$bindable()` only for props that genuinely need two-way binding.
- Events are callback props (`onselect`), and element events are attributes
  (`onclick={...}`). No `createEventDispatcher` and no `on:` directives.
- Listen on `window` and `document` with `<svelte:window>` / `<svelte:document>`, not with
  `onMount` or `$effect`.

## Markup

- Pass markup with snippets (`{#snippet ...}` and `{@render ...}`), including the `children`
  snippet, instead of slots.
- `{#each}` blocks over changing lists are keyed by a unique ID: `{#each devices as device
  (device.id)}`. Never key by index. Don't destructure items you bind to.
- Use `{#key}` sparingly. It recreates everything inside on each change; often a `$derived` is
  the right fix.
- Text interpolation (`{value}`) is escaped. `{@html}` is not allowed with untrusted data (see
  security/sveltekit-security).
- Use clsx-style arrays and objects in `class` attributes instead of `class:` directives.

## Styles

- Component styles are scoped by default. Pass values into CSS with `style:--name={value}` and
  `var(--name)`.
- A parent styles a child through CSS custom properties (`<Child --color="red" />`). Use
  `:global` only for children you don't own, and always nested under a local selector.

## Context and names

- Share state with part of the component tree through context, using `createContext` (which is
  typed) rather than `setContext`/`getContext`.
- Component files are `PascalCase.svelte`. Modules with runes outside components are
  `name.svelte.ts`.

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		deviceId: string;
		compact?: boolean;
		onselect?: (id: string) => void;
		children?: Snippet;
	}

	let { deviceId, compact = false, onselect, children }: Props = $props();
	let label = $derived(compact ? deviceId.slice(0, 8) : deviceId);
</script>

<button type="button" class="device" onclick={() => onselect?.(deviceId)}>
	{label}
	{@render children?.()}
</button>

<style>
	.device {
		font-weight: 600;
	}
</style>
```

Sources: https://svelte.dev/docs/svelte/best-practices, https://svelte.dev/docs/svelte/$props,
https://svelte.dev/docs/svelte/snippet, https://svelte.dev/docs/svelte/each,
https://svelte.dev/docs/svelte/basic-markup#Events, https://svelte.dev/docs/svelte/class,
https://svelte.dev/docs/svelte/context, https://svelte.dev/docs/svelte/scoped-styles

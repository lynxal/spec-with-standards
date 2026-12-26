# Forms and Actions

## Rules

- Mutations from pages go through form actions (`export const actions` in `+page.server.ts`), with
  a real `<form method="POST">`. Forms work without JavaScript, and `use:enhance` (from
  `$app/forms`) adds client-side behaviour on top. This is called progressive enhancement.
- Validate every field on the server with a schema (Standard Schema libraries such as `zod` or
  `valibot`), whatever the client already checked. *(profile choice of library)*
- Return validation failures with `fail(400, { errors, values })`. Return the submitted values
  without secrets (never passwords) so the form can be filled in again.
- Check authentication and authorization inside every action. Actions are public HTTP endpoints.
- Redirect after a successful mutation that changes location (`redirect(303, ...)`).
- An enhanced form whose `action` points to another page navigates there on submit (SvelteKit 3),
  like the native form.
- Name actions (`?/create`, `?/delete`) when a page has more than one.
- Remote functions (`*.remote.ts`) are still experimental in SvelteKit 3. Don't use them in
  production code unless the project has decided to accept that. *(profile choice)*

```ts
// +page.server.ts
import { fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import type { Actions } from './$types';

const DeviceInput = v.object({ name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(80)) });

export const actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');
		const result = v.safeParse(DeviceInput, Object.fromEntries(await request.formData()));
		if (!result.success) return fail(400, { errors: v.flatten(result.issues).nested });
		const id = await createDevice(locals.user.id, result.output);
		redirect(303, `/devices/${id}`);
	}
} satisfies Actions;
```

Sources: https://svelte.dev/docs/kit/form-actions, https://svelte.dev/docs/kit/$app-forms,
https://svelte.dev/docs/kit/migrating-to-sveltekit-3, https://svelte.dev/docs/kit/remote-functions,
https://standardschema.dev/

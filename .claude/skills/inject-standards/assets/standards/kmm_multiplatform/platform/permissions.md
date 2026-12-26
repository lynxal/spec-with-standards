# Platform permissions

- Let a UI owner request access in context; lower layers should check access and return a typed state or error instead of triggering a platform prompt.
- Use the permissions and usage descriptions appropriate to each platform version. Keep permission requests scoped to the feature that needs them.
- Handle denial, lack of support, and later revocation without assuming access will be granted. Verify the denied and granted paths on the affected targets.

# Traits, Types and Generics

## Common traits

- Public types implement every standard trait that makes sense (C-COMMON-TRAITS): `Debug`
  always (C-DEBUG), then `Clone`, `Copy`, `PartialEq`/`Eq`, `PartialOrd`/`Ord`, `Hash`, `Default`,
  `Display` where they apply. Derive them when possible (ANSSI LANG-CMP-DERIVE).
- Hand-written `PartialEq`, `Eq`, `PartialOrd`, `Ord` and `Hash` must agree with each other
  (ANSSI LANG-CMP-INV).
- Types holding secrets implement `Debug` by hand (or use `secrecy`) so they never print the
  secret (see security/crypto-and-secrets).
- Implement `Default` whenever `new()` takes no arguments (Clippy `new_without_default`).
- Public types are `Send` and `Sync` where possible (C-SEND-SYNC). Add a compile-time test so a
  change can't silently remove it:
  `const _: () = { const fn check<T: Send + Sync>() {} check::<Client>(); };`
- Conversions use the standard traits (C-CONV-TRAITS): `From`, `TryFrom`, `AsRef`, `AsMut`.
  Implement `From`, never `Into` directly.

## Types

- Wrap primitive values with meaning in newtypes (C-NEWTYPE): `struct DeviceId(Uuid)`. Validate
  in the constructor so an invalid value can't exist.
- Use `#[non_exhaustive]` on public enums and structs that may grow (see api/library-api).
- Make invalid states unrepresentable with enums instead of combinations of `Option` fields and
  flags.

## Generics and dispatch

- Use generics (`impl Trait` or `<T: Trait>`) by default: static dispatch, no allocation.
- Use `dyn Trait` when you need different types in one collection, smaller binaries, or a
  plugin-style boundary. Keep traits meant for `dyn` object-safe (C-OBJECT).
- Put bounds on impls and functions, not on struct definitions, unless the struct can't exist
  without them.
- Seal traits that outside crates shouldn't implement (C-SEALED), so you can add methods later.
- Define a trait only when there are (or will soon be) two implementations, or to replace a
  dependency in tests. A single concrete type is simpler.

Sources: https://rust-lang.github.io/api-guidelines/interoperability.html,
https://rust-lang.github.io/api-guidelines/type-safety.html,
https://rust-lang.github.io/api-guidelines/future-proofing.html,
https://rust-lang.github.io/api-guidelines/flexibility.html,
https://anssi-fr.github.io/rust-guide/ (LANG-CMP-INV, LANG-CMP-DERIVE)

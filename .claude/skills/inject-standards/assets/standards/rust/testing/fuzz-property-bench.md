# Fuzzing, Property Tests and Benchmarks

## Fuzzing

- Every parser of untrusted input (network frames, file formats, tokens) has a `cargo-fuzz`
  target in `fuzz/`. Fuzz targets run on nightly; the code they test stays on stable.
- A fuzz target must never panic or hang on any input. Assert round trips where they exist.
- Commit crashing inputs as regular unit tests once fixed.
- CI runs each target for a short time (`cargo +nightly fuzz run <target> -- -max_total_time=30`);
  longer runs happen on a schedule. *(profile choice)*

## Property tests

- Use `proptest` for invariants and round trips: `decode(encode(x)) == x`, sort order, or a
  "never panics on any input" check. *(profile choice)*
- Commit the `proptest-regressions/` files so failures found once are always re-run.

```rust
proptest::proptest! {
    #[test]
    fn frame_round_trips(payload in proptest::collection::vec(proptest::num::u8::ANY, 0..1024)) {
        let frame = Frame::Data(payload);
        proptest::prop_assert_eq!(parse_frame(&frame.encode()), Ok(frame));
    }
}
```

## Benchmarks

- Use `criterion` on stable *(profile choice)*; the built-in `#[bench]` is nightly-only.
- Keep benchmarks in `benches/`. Wrap inputs and outputs in `std::hint::black_box` so the
  compiler can't optimize the work away.
- A performance claim in a pull request includes before and after numbers from the same machine.

Sources: https://rust-fuzz.github.io/book/cargo-fuzz.html,
https://proptest-rs.github.io/proptest/,
https://doc.rust-lang.org/std/hint/fn.black_box.html,
https://bheisler.github.io/criterion.rs/book/

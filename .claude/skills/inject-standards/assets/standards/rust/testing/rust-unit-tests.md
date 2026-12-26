# Unit Tests

## Layout

- Unit tests live in the same file as the code, in `#[cfg(test)] mod tests { use super::*; ... }`.
  They may test private functions.
- Doc tests are tests too; keep them passing (see conventions/doc-comments).
- No third-party test framework is required. The built-in harness plus `assert!`, `assert_eq!`
  and `assert_ne!` is enough.

## Writing tests

- One behaviour per test, named after it: `rejects_token_with_bad_signature`.
- Tests return `Result<(), Box<dyn std::error::Error>>` and use `?` instead of `unwrap()`.
- Failure messages show the input: `assert_eq!(got, want, "parse({input:?})")`.
- Panics are tested with `#[should_panic(expected = "...")]`, always with `expected`.
- Table tests: an array of cases and a loop, with the case name in the assertion message.

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_frame_cases() {
        let cases = [
            ("empty", &b""[..], Err(FrameError::Short)),
            ("data", &[0x02, b'h', b'i'][..], Ok(Frame::Data(b"hi".to_vec()))),
        ];
        for (name, input, want) in cases {
            assert_eq!(parse_frame(input), want, "case {name}");
        }
    }
}
```

- Swap I/O dependencies with simple hand-written fakes behind a trait. Use a mocking crate only
  when a fake would be large. *(profile choice)*
- No real network, no fixed ports, no shared files. Use temporary directories (the `tempfile`
  crate) that are deleted on drop.
- Async tests use `#[tokio::test]`. Time-based logic uses
  `#[tokio::test(start_paused = true)]` (feature `test-util`), so timers advance instantly and
  tests don't sleep.
- Property tests for invariants and round trips: see testing/fuzz-property-bench.

## Running

- CI runs the whole workspace: `cargo test --workspace --all-targets --all-features --locked`,
  plus `cargo test --doc`.
- `cargo nextest run` may replace `cargo test` for speed and per-test isolation. It doesn't run
  doc tests, so keep `cargo test --doc` as well. *(profile choice)*

Sources: https://doc.rust-lang.org/book/ch11-00-testing.html,
https://doc.rust-lang.org/rustc/tests/index.html,
https://docs.rs/tokio/latest/tokio/attr.test.html,
https://docs.rs/tokio/latest/tokio/time/fn.pause.html, https://nexte.st/docs/running/

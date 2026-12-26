# Shared and platform tests

- Put shared behavior in `commonTest` when it can run on each target. Test platform adapters in the relevant platform test source set.
- Use deterministic coroutine tests for timing, cancellation, and streams. Prefer narrow test doubles at boundaries and test-data factories that let each case name what differs.
- Cover failure and recovery behavior as well as the successful result. Reuse the project's test runner and verify the targets affected by the change.

# Build variants and versions

- Declare build variants and platform settings in the project build configuration. Expose only the configuration shared code needs through typed values; keep credentials out of shipped binaries and generated configuration.
- Use the project's documented source sets, release versions, and platform build numbers. Verify the affected targets and variants when changing configuration, resources, or release metadata.

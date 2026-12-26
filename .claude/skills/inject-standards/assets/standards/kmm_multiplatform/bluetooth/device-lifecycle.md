# Bluetooth connection and provisioning lifecycle

- Keep platform scanning and GATT behavior behind an adapter. Model transitions explicitly and size messages for the actual connection capabilities instead of assuming the same MTU on every platform.
- Own scan, connection, and provisioning work in a defined scope. Serialize operations when the transport requires it, give them finite timeouts, and clean up on failure or cancellation.
- Use the applicable device protocol and its supported libraries for provisioning. Test disconnect, retry, and partially completed configuration.

# Deployment Hardening

A bug in the service should give an attacker as little as possible. These rules limit what the
running process can do, whether it runs under systemd, in a container, or on Kubernetes.

## Rules for every deployment

- Run as a dedicated unprivileged user, never as root.
- Grant no Linux capabilities, unless one is needed and its reason is written next to it.
- The filesystem is read-only except for the directories the service declares it writes to.
- Secrets reach the process as files with tight permissions, not as environment variables or
  command-line arguments. The application reads them through a `*_file` setting (see the
  language profile's `config` and `crypto-and-secrets` standards).
- Every hardening setting you turn off gets a comment explaining why.

## systemd services

Start from this unit and remove settings only when the service needs it:

```ini
[Service]
ExecStart=/usr/local/bin/app --config /etc/app/config.yml
User=app
Group=app
# Writable state under /var/lib/app; everything else is read-only.
StateDirectory=app
UMask=0077
# Secrets: readable as $CREDENTIALS_DIRECTORY/db-password, only by this unit's user.
LoadCredential=db-password:/etc/credstore/app.db-password

NoNewPrivileges=yes
CapabilityBoundingSet=
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
RestrictNamespaces=yes
RestrictRealtime=yes
RestrictSUIDSGID=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallErrorNumber=EPERM
```

- `SystemCallFilter=@system-service` with `SystemCallErrorNumber=EPERM` is the starting point
  the systemd manual recommends for system services.
- `DynamicUser=yes` can replace `User=` for services that need no fixed account. It turns on
  `NoNewPrivileges`, `RestrictSUIDSGID`, `ProtectSystem=strict` and a private `/tmp` by itself.
- Known exceptions:
  - JIT runtimes (Node.js, the JVM) need `MemoryDenyWriteExecute=no`; the manual lists JIT
    engines as incompatible with it.
  - Services that read network interfaces through netlink need `AF_NETLINK` in
    `RestrictAddressFamilies`.
  - Services that start login shells for people (remote maintenance agents) and must let
    them use `sudo` can't set `NoNewPrivileges=yes`, which blocks setuid programs for the
    service and every child process, or `DynamicUser=`, which turns it on.
    `RestrictSUIDSGID=yes` and the filesystem settings still work: they don't stop existing
    setuid programs. Keep them, and write the reason for `NoNewPrivileges=no` in the unit.
- Don't put secrets in `Environment=` or `EnvironmentFile=`. The manual says environment
  variables are visible to unprivileged clients over D-Bus and are inherited by child
  processes. Use `LoadCredential=` or `LoadCredentialEncrypted=` (`systemd-creds encrypt`).
- Check every unit in CI on a Linux runner with `systemd-analyze verify <unit-file>` and
  `systemd-analyze security --offline=yes --threshold=<n> <unit-file>`. The second command
  exits non-zero when the exposure score is above the threshold. The threshold is the score
  times ten: the baseline above scores 1.7, so use `--threshold=17`. Raising a threshold
  needs a review. *(profile choice)*

## Container images

- The image sets a non-root `USER` with a numeric UID (OWASP Docker Rule 2).
- Use a minimal base image: `scratch` or a distroless image for static Go and Rust binaries.
  *(profile choice)*
- Pin the base image by digest (`FROM image@sha256:...`) and let the dependency bot update
  it. *(profile choice)*
- No secrets in the image. Use BuildKit secret mounts (`RUN --mount=type=secret`) during the
  build, not `ARG`, `ENV` or copied files (OWASP Docker Rule 12).
- Use `COPY`, not `ADD`. Scan the image in CI with a tool such as Trivy or Grype (OWASP Docker
  Rule 9).

## Running containers

- Drop all capabilities and add back only what's needed: `--cap-drop=ALL`. Never use
  `--privileged` (OWASP Docker Rule 3).
- `--security-opt=no-new-privileges` (Rule 4).
- Read-only root filesystem with a tmpfs for scratch space: `--read-only --tmpfs /tmp`
  (Rule 8).
- Never mount the Docker socket into a container (Rule 1).
- Set memory, CPU and process limits (Rule 7).
- Publish ports bound to an address on purpose (`-p 127.0.0.1:8080:8080` for local-only use).
  Docker's port publishing bypasses host firewalls such as UFW (Rule 5a).
- Keep the default seccomp and AppArmor or SELinux profiles enabled (Rule 6).

## Kubernetes

- Namespaces running the service enforce the Pod Security Standard `restricted` profile. It
  requires `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`
  (only `NET_BIND_SERVICE` may be added back), and a `RuntimeDefault` or `Localhost` seccomp
  profile.
- Also set `readOnlyRootFilesystem: true`. The `restricted` profile doesn't require it, so
  enforce it separately. *(profile choice)*
- Set these on each container's `securityContext`; `allowPrivilegeEscalation`,
  `readOnlyRootFilesystem` and `capabilities` exist only at container level.

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
  seccompProfile:
    type: RuntimeDefault
```

Sources: https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html,
https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html,
https://systemd.io/CREDENTIALS/,
https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html,
https://docs.docker.com/build/building/secrets/,
https://kubernetes.io/docs/concepts/security/pod-security-standards/#restricted,
https://kubernetes.io/docs/tasks/configure-pod-container/enforce-standards-namespace-labels/

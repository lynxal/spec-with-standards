# Authentication and Sessions

For services that log people in. Password hashing, token signing and randomness are in each
language profile's `security/crypto-and-secrets`; device and service-to-service credentials are
out of scope here.

## Decide first

- Prefer an established identity provider (OIDC) or the framework's auth library over custom
  login code. *(profile choice)*
- Write these decisions in the project's security documentation before building them (ASVS
  5.0 "documented security decisions"):
  - every way a user can authenticate, and the strength each one requires (ASVS v5.0.0-6.1.3)
  - how brute force and credential stuffing are limited (v5.0.0-6.1.1)
  - the session idle timeout and maximum lifetime, with reasons for any departure from NIST
    SP 800-63B (v5.0.0-7.1.1)
  - how many sessions one account may have at once (v5.0.0-7.1.2)

## Passwords

- Minimum length is 15 characters when the password is the only factor, and 8 when it's one of
  several (NIST SP 800-63B-4 §3.1.1.2).
- Accept at least 64 characters, including spaces and Unicode. No composition rules ("one
  digit, one symbol") and no forced periodic changes; force a change only when there's evidence
  of compromise (NIST §3.1.1.2; ASVS v5.0.0-6.2.5, 6.2.9, 6.2.10).
- Check new passwords against a list of common and breached passwords (NIST §3.1.1.2; ASVS
  v5.0.0-6.2.4, 6.2.12).
- Verify the password exactly as typed: no trimming, truncation or case change (ASVS
  v5.0.0-6.2.8). Hash with Argon2id. bcrypt reads at most 72 bytes, which conflicts with the
  64-character rule for non-ASCII passwords, so use it only for existing systems (OWASP
  Password Storage).
- Allow paste and password managers (ASVS v5.0.0-6.2.7).
- Changing a password requires the current one (ASVS v5.0.0-6.2.3).
- No password hints or security questions (ASVS v5.0.0-6.4.2), and no default accounts such as
  `admin` (v5.0.0-6.3.2).

## Login

- Give the same response for "unknown user" and "wrong password": same message, same status
  code, similar timing. Run the password hash for unknown users too, so timing doesn't reveal
  which accounts exist (OWASP Authentication).
- Throttle failed logins per account, not only per IP address, and cap consecutive failures
  per account at 100 or fewer (NIST §3.2.2). Lockout can be abused to lock real users out, so
  keep the account-recovery path open (OWASP Authentication).
- Offer multi-factor authentication. Require it for administrator accounts. *(profile choice)*
  One-time codes work once only, and TOTP codes are valid for at most 30 seconds (ASVS
  v5.0.0-6.5.1, 6.5.5). Store recovery codes hashed (v5.0.0-6.5.2).
- Ask for authentication again before changing email address, password or MFA settings (ASVS
  v5.0.0-7.5.1).

## Sessions

- Prefer server-side sessions: a random session ID in a cookie, which can be revoked at once.
  The ID comes from a CSPRNG and has at least 128 bits of entropy (ASVS v5.0.0-7.2.3). Store a
  hash of it on the server, not the raw value (OWASP Session Management).
- Issue a new session ID on login and on re-authentication, and end the old one. This blocks
  session fixation (ASVS v5.0.0-7.2.4).
- Session cookie: `__Host-` name prefix, `Secure`, `HttpOnly`, `SameSite=Strict` or `Lax`,
  `Path=/`, no `Domain` (OWASP Session Management).
- Enforce both timeouts on the server. Default to 1 hour idle and 24 hours absolute (NIST
  AAL2), and 15 minutes idle and 12 hours absolute for administrator sessions (NIST AAL3).
  *(profile choice to map admin sessions to AAL3)*
- Logout invalidates the session on the server, not just the cookie (ASVS v5.0.0-7.4.1).
  Disabling or deleting an account ends all its sessions (v5.0.0-7.4.2). After a password or
  MFA change, offer to end all other sessions (v5.0.0-7.4.3).
- Users can see their active sessions and end them (ASVS v5.0.0-7.5.2).
- Never log session IDs or tokens. Log a hash if you need to link entries to one session (OWASP
  Session Management).
- Signed tokens (JWTs) have no revocation of their own, which is why server-side sessions are
  preferred. If you use JWTs for sessions, keep their lifetime short and revoke them with a
  deny list keyed on `jti` and `iss`, not on the raw token or its hash (OWASP JWT).

## Password reset

- Same response whether or not the account exists (OWASP Forgot Password).
- The reset token is random (CSPRNG), single-use, expires quickly, and is stored hashed.
- Build the reset link from configured settings, never from the request's `Host` header.
- The reset page sends `Referrer-Policy: no-referrer`, so the token doesn't leak to other sites.
- After a reset, don't log the user in automatically; offer to end existing sessions.
- Reset never skips MFA that the account has enabled (ASVS v5.0.0-6.4.3).

Sources: https://csrc.nist.gov/pubs/sp/800/63/b/4/final, https://pages.nist.gov/800-63-4/sp800-63b.html,
https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md,
https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md,
https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md,
https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html,
https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#jwt-denylist

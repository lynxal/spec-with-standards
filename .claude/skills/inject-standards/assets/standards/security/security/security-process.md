# Security Process

How security work is planned, reviewed and handled after release. The other security
standards say what to build; this one says when to stop and think about security, and how to
take vulnerability reports.

## Security level

- Each project chooses an OWASP ASVS 5.0 level in its security documentation and writes down
  why. ASVS says most applications should aim for Level 2 and leaves the choice to a risk
  decision. Default to Level 2 for anything with user accounts, remote access or production
  data. *(profile choice)*
- Reference requirements with their version, for example `v5.0.0-7.2.4`. ASVS numbers can
  change between versions.
- Where ASVS asks for a documented decision (session timeouts, brute-force controls,
  authentication pathways, data classification), write it in the security documentation
  before the code. The code is then reviewed against what was written.

## Threat modelling

- Threat model before implementation when a change (*profile choice* for this list):
  - adds a service, an external interface or a new kind of client
  - adds or moves a trust boundary, for example a new network path or a new privilege level
  - changes authentication, authorization, sessions or cryptography
  - starts storing or sending a new kind of sensitive data
- Keep the model in the repository, next to the code it describes (for example
  `docs/security/threat-model-<area>.md`), and review it in pull requests like code.
  *(profile choice for the location)*
- Answer the four questions: what are we working on, what can go wrong, what are we going to
  do about it, did we do a good enough job (Threat Modeling Manifesto).
- Draw a data flow diagram with trust boundaries. Use STRIDE (spoofing, tampering,
  repudiation, information disclosure, denial of service, elevation of privilege) as prompts
  for each element and flow.
- Record a response for every threat: mitigate, eliminate, transfer or accept, with who
  decided. Turn each mitigation into a requirement that has a test (OWASP Threat Modeling).
- Update the model when the architecture, data flows or trust boundaries change (OWASP Threat
  Modeling; NIST SSDF PW.1.1).

## Review

- Changes that touch authentication, authorization, sessions, cryptography, parsing of
  untrusted input, file paths or process execution get a reviewer who checks them against the
  relevant standards (NIST SSDF PW.7). *(profile choice for the list)*
- A fixed vulnerability gets a regression test. *(profile choice)* Write down its root cause
  and look for the same mistake elsewhere in the code (NIST SSDF RV.3.1, RV.3.3).

## Vulnerability reports

- Every repository has a `SECURITY.md` in the root, `.github/` or `docs/` folder. It lists
  the supported versions and explains how to report a vulnerability privately (GitHub docs;
  NIST SSDF RV.1.3).
- Public GitHub repositories enable private vulnerability reporting, so reports arrive as
  private advisories instead of public issues.
- Web services publish `/.well-known/security.txt` (RFC 9116) over HTTPS as
  `text/plain; charset=utf-8`. It must contain `Contact` and `Expires`; keep `Expires` less
  than a year ahead and renew it before it lapses.
- Each report is confirmed, rated for severity and tracked to a fix (NIST SSDF RV.1, RV.2).
  Publish fixed vulnerabilities as security advisories so users know to upgrade.
  *(profile choice for using GitHub Security Advisories)*

Sources: https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md,
https://asvs.owasp.org/,
https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html,
https://www.threatmodelingmanifesto.org/,
https://csrc.nist.gov/pubs/sp/800/218/final,
https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file,
https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository,
https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/configuring-private-vulnerability-reporting-for-a-repository,
https://www.rfc-editor.org/rfc/rfc9116

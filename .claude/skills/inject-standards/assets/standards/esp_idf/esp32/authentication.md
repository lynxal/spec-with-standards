# ESP32 Authentication

## HTTP Basic Auth

Use HTTP Basic Authentication (no sessions/cookies):

```c
// Check auth at start of protected handlers
if (!auth_verify_request(req)) {
    return auth_send_unauthorized(req);
}
```

Benefits:
- Browser handles credential prompts natively
- No session storage needed (saves RAM)
- Stateless - each request is self-contained
- Simple implementation

The browser sends the password with every request, and Basic Auth doesn't encrypt it. Serve protected pages over HTTPS (`esp_https_server`).

## 401 Response

Return proper WWW-Authenticate header:

```c
esp_err_t auth_send_unauthorized(httpd_req_t *req) {
    httpd_resp_set_status(req, "401 Unauthorized");
    httpd_resp_set_hdr(req, "WWW-Authenticate", "Basic realm=\"DeviceName\"");
    httpd_resp_send(req, "Unauthorized", HTTPD_RESP_USE_STRLEN);
    return ESP_OK;
}
```

## Password Hashing

Never store plaintext passwords or a plain SHA-256 of them. Use PBKDF2 with a random salt per password (ESP-IDF 5.x):

```c
#include "esp_random.h"
#include "mbedtls/pkcs5.h"

#define SALT_LEN  16
#define HASH_LEN  32

typedef struct {
    uint8_t  salt[SALT_LEN];
    uint8_t  hash[HASH_LEN];
    uint32_t iterations;
} password_record_t;

static esp_err_t hash_password(const char *password, uint32_t iterations,
                               password_record_t *out) {
    esp_fill_random(out->salt, SALT_LEN);
    out->iterations = iterations;
    int ret = mbedtls_pkcs5_pbkdf2_hmac_ext(MBEDTLS_MD_SHA256,
        (const unsigned char *)password, strlen(password),
        out->salt, SALT_LEN, iterations, HASH_LEN, out->hash);
    return ret == 0 ? ESP_OK : ESP_FAIL;
}
```

- Store the salt, hash and iteration count together in NVS, so the count can be raised later.
- OWASP recommends 600,000 iterations for PBKDF2-HMAC-SHA256. That may be too slow on an ESP32: measure on the target chip and use the highest count with an acceptable login time.
- `esp_fill_random()` needs Wi-Fi or Bluetooth running, or the bootloader entropy source enabled, to return true random numbers.

## Password Requirements

Check these on the device. Browser checks only help the user:

- Minimum 15 characters, because the password is the only factor
- Accept at least 64 characters, including spaces
- No composition rules ("one digit, one symbol")
- Reject common passwords and the device's own name or serial

See `security/auth-and-sessions` for the reasoning.

## Rate Limiting

Limit failed logins as well as password changes:

```c
#define LOGIN_FAILURE_LIMIT         10       // Max failed logins per window
#define LOGIN_FAILURE_WINDOW_MS     900000   // 15 minutes

#define PASSWORD_CHANGE_RATE_LIMIT  10       // Max changes per window
#define PASSWORD_CHANGE_WINDOW_MS   3600000  // 1 hour

// Store attempt count and window start in NVS
// Reset window when it expires
// Return ESP_ERR_INVALID_STATE when rate limited
```

## First-Time Setup

Never ship a password that is the same on every device, such as `admin`/`admin`.

1. With no password in NVS, the device is in setup mode and serves only the setup pages
2. The user must set a password before any other endpoint works
3. Factory reset erases the password and returns the device to setup mode

Setup mode is protected by the device's own access point password (see `esp32/device-provisioning`).

## Credential Verification

```c
bool auth_verify_request(httpd_req_t *req) {
    // 1. Get Authorization header
    // 2. Check for "Basic " prefix
    // 3. Base64 decode credentials
    // 4. Split username:password
    // 5. Hash provided password with the stored salt and iteration count
    // 6. Compare with mbedtls_ct_memcmp(), never memcmp() or strcmp()
    // 7. Clear sensitive data from memory
}
```

PBKDF2 is slow on purpose, and Basic Auth sends the password with every request. After a successful check, keep an HMAC-SHA256 of the credentials in RAM, using a random key created at boot. Compare later requests with that, and clear it when the password changes.

Always clear credentials from memory after verification. The compiler can remove a plain `memset()`:

```c
#include "mbedtls/platform_util.h"

mbedtls_platform_zeroize(credentials, sizeof(credentials));
```

## Logout

Basic Auth has no "logout" - browser caches credentials. Force re-auth by returning 401:

```c
static esp_err_t logout_handler(httpd_req_t *req) {
    return auth_send_unauthorized(req);  // Clears browser cache
}
```

# ESP32 REST API Design

## Response Format

All responses are JSON with `application/json` content type.

**Success response:**
```json
{"success": true, "data": {...}}
```

**Error response:**
```json
{"success": false, "message": "Human-readable error description"}
```

- `message` field only on errors
- `data` field only on success (omit if no data to return)

## Endpoint Naming

Pattern: `/api/<resource>/<action>`

```
/api/status              GET   System status
/api/output/level        POST  Set output level
/api/sensor/reading      GET   Get sensor data
/api/wifi/scan           GET   Scan networks
/api/wifi/connect        POST  Connect to network
/api/auth/password       POST  Change password
/api/system/reset        POST  Factory reset
/api/ota/upload          POST  Upload firmware
```

## Authentication

Use HTTP Basic Auth over HTTPS with salted PBKDF2 password hashes (see `esp32/authentication`).

**Protected endpoints** - check auth at start:
```c
static esp_err_t api_handler(httpd_req_t *req) {
    if (!auth_verify_request(req)) {
        return auth_send_unauthorized(req);
    }
    // ... handler logic
}
```

**Provisioning endpoints** - unauthenticated only in setup mode, before a password is set:
- `/api/wifi/scan` - Scan available networks
- `/api/wifi/connect` - Connect to network
- `/api/wifi/status` - Get connection status

Rationale: Device must be configurable before user sets a password. After that, these endpoints need authentication like any other.

## Handler Pattern

```c
static esp_err_t api_<resource>_handler(httpd_req_t *req) {
    // 1. Auth check (if protected)
    if (!auth_verify_request(req)) {
        return auth_send_unauthorized(req);
    }

    // 2. Parse request body (POST only)
    char content[256];
    int ret = httpd_req_recv(req, content, sizeof(content) - 1);
    if (ret <= 0) {
        httpd_resp_set_status(req, "400 Bad Request");
        httpd_resp_set_type(req, "application/json");
        httpd_resp_sendstr(req, "{\"success\":false,\"message\":\"Invalid request\"}");
        return ESP_FAIL;
    }
    content[ret] = '\0';

    cJSON *json = cJSON_Parse(content);
    if (json == NULL) {
        // return 400 error
    }

    // 3. Process request
    // ...

    // 4. Build JSON response
    cJSON *response = cJSON_CreateObject();
    cJSON_AddBoolToObject(response, "success", true);

    char *json_str = cJSON_Print(response);
    cJSON_Delete(response);

    httpd_resp_set_type(req, "application/json");
    httpd_resp_sendstr(req, json_str);
    free(json_str);

    return ESP_OK;
}
```

## Registration

Register handlers in `api_handler_init()`:

```c
httpd_uri_t uri = {
    .uri = "/api/resource/action",
    .method = HTTP_GET,  // or HTTP_POST
    .handler = api_handler,
    .user_ctx = NULL
};
httpd_register_uri_handler(server, &uri);
```

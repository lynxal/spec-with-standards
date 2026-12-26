# ESP32 OTA Update

## Partition Table

Use ESP-IDF factory/OTA partition scheme:

```csv
# Name,   Type, SubType, Offset,   Size
nvs,      data, nvs,     0x9000,   0x4000
otadata,  data, ota,     0xd000,   0x2000
phy_init, data, phy,     0xf000,   0x1000
factory,  app,  factory, 0x10000,  1M
ota_0,    app,  ota_0,   0x110000, 1M
ota_1,    app,  ota_1,   0x210000, 1M
```

Configure in `menuconfig`: Partition Table → Custom partition table CSV

## Update Methods

Support two update methods:

### 1. File Upload (POST /api/ota/upload)

```c
// Receive chunks and write directly
while ((received = httpd_req_recv(req, buf, sizeof(buf))) > 0) {
    esp_ota_write(ota_handle, buf, received);
    total += received;
}
```

### 2. HTTPS URL Download (POST /api/ota/url)

```c
esp_http_client_config_t http_config = {
    .url = url,
    .crt_bundle_attach = esp_crt_bundle_attach,
};
esp_https_ota_config_t ota_config = {
    .http_config = &http_config,
};
esp_err_t ret = esp_https_ota(&ota_config);
```

Never set `skip_cert_common_name_check`: it lets any server with a trusted certificate pose as the update server. For a private update server, embed its CA certificate and set `.cert_pem` instead of `.crt_bundle_attach`.

## OTA Flow

```c
// 1. Begin - get next partition
ota_partition = esp_ota_get_next_update_partition(NULL);
esp_ota_begin(ota_partition, OTA_SIZE_UNKNOWN, &ota_handle);

// 2. Write - receive and write chunks
esp_ota_write(ota_handle, data, len);

// 3. End - validate and set boot partition
esp_ota_end(ota_handle);  // Validates firmware header
esp_ota_set_boot_partition(ota_partition);

// 4. Reboot
vTaskDelay(pdMS_TO_TICKS(2000));  // Allow response to send
esp_restart();
```

## Progress Tracking

Track status for UI feedback:

```c
typedef struct {
    bool updating;      // Update in progress
    uint8_t progress;   // 0-100 percent
    char message[64];   // Status message
} ota_status_t;

// Update progress during write
progress = (bytes_written * 100) / estimated_total;
if (progress > 99) progress = 99;  // Cap until validated
```

## Mutex Protection

Prevent concurrent OTA operations:

```c
static SemaphoreHandle_t ota_mutex = NULL;

// Before starting
if (xSemaphoreTake(ota_mutex, pdMS_TO_TICKS(1000)) != pdTRUE) {
    return ESP_ERR_INVALID_STATE;  // Already in progress
}
```

## Rollback Support

Mark firmware as valid only after successful boot:

```c
// In app_main() after successful initialization
const esp_partition_t *running = esp_ota_get_running_partition();
esp_ota_img_states_t state;
esp_ota_get_state_partition(running, &state);

if (state == ESP_OTA_IMG_PENDING_VERIFY) {
    // New firmware booted successfully, mark as valid
    esp_ota_mark_app_valid_cancel_rollback();
}
```

If new firmware crashes before marking valid, bootloader automatically rolls back.

## Error Handling

Abort cleanly on failure:

```c
void ota_update_abort(void) {
    if (ota_handle != 0) {
        esp_ota_abort(ota_handle);
    }
    ota_handle = 0;
    ota_partition = NULL;
    ota_status.updating = false;
}
```

## API Endpoints

```
POST /api/ota/upload  - Upload firmware binary (application/octet-stream)
POST /api/ota/url     - Download from URL: {"url": "https://..."}
GET  /api/ota/status  - Get update status: {updating, progress, message}
```

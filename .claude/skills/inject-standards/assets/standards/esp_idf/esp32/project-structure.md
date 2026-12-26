# ESP32 Project Structure

## File Organization

All modules in `main/` as flat `.c/.h` pairs. No subdirectories - ESP-IDF projects are small enough that subdirs add unnecessary complexity.

```
main/
├── main.c           # Entry point, init sequence
├── config.h         # All constants (GPIO, timeouts, keys)
├── <module>.c       # Implementation
├── <module>.h       # Public interface
└── CMakeLists.txt   # List all .c files in SRCS
```

## Module Pattern

Each module follows this structure:

```c
// <module>.c
#include "<module>.h"
#include "config.h"
#include "esp_log.h"

static const char *TAG = LOG_TAG_<MODULE>;  // From config.h

esp_err_t <module>_init(void) {
    ESP_LOGI(TAG, "Initializing <module>...");
    // ...
    return ESP_OK;
}
```

## Init Sequence (app_main)

Initialize in layers. Order within layers is flexible, but layers must be sequential:

```c
void app_main(void) {
    // Layer 1: Storage
    ESP_ERROR_CHECK(init_nvs());
    ESP_ERROR_CHECK(nvs_storage_init());

    // Layer 2: System
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());

    // Layer 3: Peripherals
    ESP_ERROR_CHECK(auth_init());
    ESP_ERROR_CHECK(<peripheral>_init());

    // Layer 4: Network
    ESP_ERROR_CHECK(wifi_manager_init());

    // Layer 5: Application
    ESP_ERROR_CHECK(web_server_init());
    ESP_ERROR_CHECK(api_handler_init());
    ESP_ERROR_CHECK(ota_update_init());
}
```

## Logging Tags

Define all tags in `config.h`:

```c
#define LOG_TAG_MAIN    "MAIN"
#define LOG_TAG_WIFI    "WIFI"
#define LOG_TAG_WEB     "WEB"
#define LOG_TAG_API     "API"
```

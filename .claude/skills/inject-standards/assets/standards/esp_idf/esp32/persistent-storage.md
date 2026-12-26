# ESP32 Persistent Storage (NVS)

## Namespace

One NVS namespace per project:

```c
#define NVS_NAMESPACE  "productname"  // e.g., "exampledevice"
```

## Key Definitions

Define all keys in `config.h` with short snake_case names (NVS limit: 15 chars):

```c
#define NVS_KEY_WIFI_SSID      "wifi_ssid"
#define NVS_KEY_WIFI_PASSWORD  "wifi_pass"
#define NVS_KEY_ADMIN_PASSWORD "admin_pass"   // Salted hash, never the password
#define NVS_KEY_LAST_SPEED     "last_speed"
#define NVS_KEY_FEATURE_ON     "feature_on"
```

## Module Structure

`nvs_storage.c/h` manages all NVS operations:

```c
// nvs_storage.h
esp_err_t nvs_storage_init(void);
esp_err_t nvs_storage_save_wifi_credentials(const char *ssid, const char *password);
esp_err_t nvs_storage_load_wifi_credentials(char *ssid, char *password);
esp_err_t nvs_storage_factory_reset(void);
```

## Save/Load Pattern

Each setting has a save/load pair:

```c
// Save - always commit
esp_err_t nvs_storage_save_<thing>(<type> value) {
    esp_err_t ret = nvs_set_<type>(handle, NVS_KEY_<THING>, value);
    if (ret != ESP_OK) return ret;
    return nvs_commit(handle);
}

// Load - handle not-found gracefully
esp_err_t nvs_storage_load_<thing>(<type> *value) {
    if (value == NULL) return ESP_ERR_INVALID_ARG;
    return nvs_get_<type>(handle, NVS_KEY_<THING>, value);
}
```

## Boolean Storage

Store booleans as `u8` (0 or 1):

```c
esp_err_t nvs_storage_save_feature_enabled(bool enabled) {
    esp_err_t ret = nvs_set_u8(handle, NVS_KEY_FEATURE_ON, enabled ? 1 : 0);
    if (ret != ESP_OK) return ret;
    return nvs_commit(handle);
}

esp_err_t nvs_storage_load_feature_enabled(bool *enabled) {
    if (enabled == NULL) return ESP_ERR_INVALID_ARG;
    uint8_t value = 0;
    esp_err_t ret = nvs_get_u8(handle, NVS_KEY_FEATURE_ON, &value);
    if (ret == ESP_OK) {
        *enabled = (value != 0);
    }
    return ret;
}
```

## Initialization

```c
static nvs_handle_t storage_handle;

esp_err_t nvs_storage_init(void) {
    return nvs_open(NVS_NAMESPACE, NVS_READWRITE, &storage_handle);
}
```

Call in `app_main()` after `nvs_flash_init()`.

## Factory Reset

Erase all keys in namespace:

```c
esp_err_t nvs_storage_factory_reset(void) {
    esp_err_t ret = nvs_erase_all(storage_handle);
    if (ret != ESP_OK) return ret;
    return nvs_commit(storage_handle);
}
```

After factory reset, reboot device to reinitialize with defaults.

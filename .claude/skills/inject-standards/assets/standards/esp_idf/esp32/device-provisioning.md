# ESP32 Device Provisioning

## Serial Number Generation

Generate unique device serial from MAC address (deterministic):

```c
static void generate_serial(char *serial, size_t len) {
    uint8_t mac[6];
    esp_read_mac(mac, ESP_MAC_WIFI_STA);
    snprintf(serial, len, "%02x%02x%02x", mac[3], mac[4], mac[5]);
}
```

Use serial for: AP SSID, mDNS hostname, device identification.

## WiFi Mode Flow

```
┌─────────────┐     Connected      ┌──────────┐
│  APSTA Mode │ ─────────────────► │ STA Only │
│ (startup)   │                    │ (secure) │
└─────────────┘                    └──────────┘
       ▲                                 │
       │         Disconnect/Fail         │
       └─────────────────────────────────┘
```

- **Startup**: APSTA mode (AP for provisioning + STA for connecting)
- **Connected**: Disable AP immediately (security)
- **Disconnect/Fail**: Re-enable AP for re-provisioning

## AP Configuration

WPA2 network with a password that is unique to each device:

```c
#define AP_SSID_PREFIX    "<ProductName>-"  // e.g., "ExampleDevice-"
#define AP_CHANNEL        1
#define AP_MAX_CONN       4
#define AP_AUTHMODE       WIFI_AUTH_WPA2_PSK
```

SSID format: `<prefix><serial>` → `ExampleDevice-a1b2c3`

Generate the AP password randomly at manufacture, print it on the device label, and store it where factory reset doesn't erase it. Never derive it from the MAC address or serial, which the SSID reveals.

Don't use an open AP: anyone nearby could read the home WiFi password while the user enters it.

## mDNS Discovery

Register mDNS service for easy access:

```c
mdns_hostname_set(hostname);           // e.g., "exampledevice-a1b2c3"
mdns_instance_name_set(INSTANCE_NAME); // e.g., "ExampleDevice Controller"
mdns_service_add(NULL, "_http", "_tcp", 80, NULL, 0);
```

Device accessible at: `http://<hostname>.local`

## Credential Flow

1. On boot: Try saved credentials from NVS
2. If no credentials or connection fails: Stay in AP mode
3. User connects to AP with the password on the label, opens `192.168.4.1`, sets the device password, enters WiFi credentials
4. On successful connection: Save credentials to NVS, disable AP
5. On future boots: Auto-connect using saved credentials

## Auto-Reconnect

```c
#define WIFI_RECONNECT_ATTEMPTS  5
#define WIFI_RECONNECT_DELAY_MS  5000
```

After max attempts: Fall back to APSTA mode for re-provisioning.

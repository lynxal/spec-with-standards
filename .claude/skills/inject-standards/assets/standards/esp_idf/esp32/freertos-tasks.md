# ESP32 FreeRTOS Tasks

## Task Priorities

Define in `config.h`:

```c
#define TASK_PRIORITY_HIGH    5   // Time-critical tasks (ISR deferral)
#define TASK_PRIORITY_NORMAL  3   // Application tasks
#define TASK_PRIORITY_LOW     1   // Background/monitoring tasks
```

FreeRTOS priorities: 0 = lowest (idle), configMAX_PRIORITIES-1 = highest.

## Stack Sizes

Tiered stack sizing:

```c
#define TASK_STACK_SIZE_SMALL   2048   // Simple state machines
#define TASK_STACK_SIZE_DEFAULT 4096   // Most application tasks
#define TASK_STACK_SIZE_LARGE   8192   // Network/HTTP/OTA tasks
```

Use `uxTaskGetStackHighWaterMark()` to tune sizes during development.

## Task Creation

```c
static TaskHandle_t task_handle = NULL;

BaseType_t ret = xTaskCreate(
    task_function,           // Function pointer
    "task_name",             // Name (for debugging)
    TASK_STACK_SIZE_DEFAULT, // Stack size
    NULL,                    // Parameters
    TASK_PRIORITY_NORMAL,    // Priority
    &task_handle             // Handle (optional)
);

if (ret != pdPASS) {
    ESP_LOGE(TAG, "Failed to create task");
    return ESP_FAIL;
}
```

## Task Loop Pattern

Long-running tasks use infinite loop with delay:

```c
static void monitor_task(void *pvParameters) {
    ESP_LOGI(TAG, "Monitor task started");

    while (1) {
        vTaskDelay(pdMS_TO_TICKS(1000));  // 1 second delay

        // Do periodic work
        check_sensors();
        update_status();
    }
}
```

## Precise Timing

Use `vTaskDelayUntil()` for consistent intervals:

```c
static void sample_task(void *pvParameters) {
    TickType_t last_wake = xTaskGetTickCount();

    while (1) {
        // Wakes at exact intervals regardless of processing time
        vTaskDelayUntil(&last_wake, pdMS_TO_TICKS(100));

        // Sample at precise 100ms intervals
        read_sensor();
    }
}
```

## One-Shot Tasks

Self-delete after completion:

```c
static void update_task(void *pvParameters) {
    char *url = (char *)pvParameters;

    // Perform update
    do_update(url);

    // Clean up
    free(url);

    // Self-delete (handle becomes invalid)
    vTaskDelete(NULL);
}
```

## Mutex Protection

For shared resources:

```c
static SemaphoreHandle_t data_mutex = NULL;

// Initialize once
data_mutex = xSemaphoreCreateMutex();

// Protect critical sections
if (xSemaphoreTake(data_mutex, pdMS_TO_TICKS(1000)) == pdTRUE) {
    // Access shared resource
    shared_data++;
    xSemaphoreGive(data_mutex);
} else {
    ESP_LOGE(TAG, "Mutex timeout");
}
```

## ISR Handlers

Keep ISR code minimal with `IRAM_ATTR`:

```c
static volatile uint32_t pulse_count = 0;

static void IRAM_ATTR gpio_isr_handler(void *arg) {
    // ONLY increment counters or set flags
    // NO logging, malloc, or FreeRTOS calls
    pulse_count++;
}
```

### ISR Rules

- Mark with `IRAM_ATTR` (code must be in RAM)
- No `ESP_LOG*()` calls
- No `malloc()`/`free()`
- No FreeRTOS API (use `FromISR` variants only if needed)
- Increment counters or set flags only

### Deferred ISR Processing

Process in a task, not in ISR:

```c
static void IRAM_ATTR button_isr(void *arg) {
    BaseType_t xHigherPriorityTaskWoken = pdFALSE;
    // Notify task instead of processing here
    vTaskNotifyGiveFromISR(task_handle, &xHigherPriorityTaskWoken);
    portYIELD_FROM_ISR(xHigherPriorityTaskWoken);
}

static void button_task(void *pvParameters) {
    while (1) {
        // Wait for ISR notification
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        // Safe to do complex processing here
        handle_button_press();
    }
}
```

## Watchdog Pattern

Monitor critical tasks:

```c
// Task sends heartbeat
void critical_task(void *pvParameters) {
    while (1) {
        vTaskDelay(pdMS_TO_TICKS(100));
        do_work();
        watchdog_heartbeat(COMPONENT_ID);  // Signal alive
    }
}

// Watchdog checks heartbeats periodically
// Reboots if task becomes unresponsive
```

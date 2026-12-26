# Timer-Based UI Updates

Use `lv_timer_create()` to refresh dynamic data on screen:

```c
static lv_timer_t *update_timer;

// Create timer (100ms interval)
update_timer = lv_timer_create(update_callback, 100, NULL);
```

## Update Callback

```c
void update_callback(lv_timer_t *t) {
    char buf[64];

    // Format and display sensor data
    snprintf(buf, sizeof(buf), "%ld MB", storage_size);
    lv_label_set_text(size_label, buf);

    // Update status indicators
    if (wifi_connected) {
        lv_label_set_text(status_label, "Connected");
    }
}
```

## Cleanup

```c
void screen_close(void) {
    if (update_timer) {
        lv_timer_del(update_timer);
        update_timer = NULL;
    }
}
```

**Guidelines:**
- Use 100-1000ms intervals depending on data update frequency
- Delete timers when leaving screens to prevent memory leaks
- Keep callbacks fast — heavy processing blocks LVGL rendering

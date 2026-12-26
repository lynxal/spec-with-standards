# Tick Timer

LVGL requires a periodic tick for animations, gestures, and timeouts. Use `esp_timer` with 2ms period:

```c
#define EXAMPLE_LVGL_TICK_PERIOD_MS    2

void example_increase_lvgl_tick(void *arg) {
    lv_tick_inc(EXAMPLE_LVGL_TICK_PERIOD_MS);
}

// In LVGL_Init()
const esp_timer_create_args_t lvgl_tick_timer_args = {
    .callback = &example_increase_lvgl_tick,
    .name = "lvgl_tick"
};
esp_timer_handle_t lvgl_tick_timer = NULL;
esp_timer_create(&lvgl_tick_timer_args, &lvgl_tick_timer);
esp_timer_start_periodic(lvgl_tick_timer, EXAMPLE_LVGL_TICK_PERIOD_MS * 1000);
```

**Why 2ms:**
- Provides smooth animations (~500 ticks/second)
- Low enough overhead for ESP32-C6
- LVGL recommends 1-10ms tick period

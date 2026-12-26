# esp_lvgl_port Integration

Use the `esp_lvgl_port` component for simplified LVGL integration with ESP-IDF.

## Dependencies

In `idf_component.yml`:

```yaml
dependencies:
  lvgl/lvgl: "~9.2"
  espressif/esp_lvgl_port: "^2.3.0"
```

## Initialization Sequence

1. Initialize SPI bus
2. Create panel IO (`io_handle`)
3. Create panel (`panel_handle`)
4. Initialize LVGL port
5. Add display to LVGL port

```c
// 1-3: SPI and panel setup (see lcd/spi-configuration)
// ...

// 4. Initialize LVGL port
const lvgl_port_cfg_t lvgl_cfg = ESP_LVGL_PORT_INIT_CONFIG();
ESP_ERROR_CHECK(lvgl_port_init(&lvgl_cfg));

// 5. Add display
const lvgl_port_display_cfg_t disp_cfg = {
    .io_handle = io_handle,       // REQUIRED - must not be NULL
    .panel_handle = panel_handle,
    .buffer_size = LCD_H_RES * 20,
    .double_buffer = true,
    .hres = LCD_H_RES,
    .vres = LCD_V_RES,
    .monochrome = false,
    .rotation = {
        .swap_xy = false,
        .mirror_x = true,
        .mirror_y = false,
    },
    .flags = {
        .swap_bytes = true,  // Required for SPI displays (RGB565 byte order)
    },
};

lv_display_t *disp = lvgl_port_add_disp(&disp_cfg);
```

## Thread Safety

LVGL is not thread-safe. Use `lvgl_port_lock()` before any LVGL API calls from tasks:

```c
if (lvgl_port_lock(100)) {  // 100ms timeout
    // Safe to call LVGL APIs
    lv_label_set_text(label, "Hello");
    ui_update_values();

    lvgl_port_unlock();
}
```

**Note:** The esp_lvgl_port creates its own task that calls `lv_timer_handler()` — do not call it manually.

## Common Pitfalls

### 1. NULL io_handle

```c
// WRONG - will crash with assertion failure
.io_handle = NULL,

// CORRECT - pass the handle from esp_lcd_new_panel_io_spi()
.io_handle = io_handle,
```

### 2. Function Name Conflicts

Don't name your functions the same as library functions:

```c
// WRONG - conflicts with esp_lvgl_port's lvgl_port_init()
static void lvgl_port_init(void) { ... }

// CORRECT - use a unique name
static void lvgl_display_init(void) { ... }
```

### 3. Forgetting to Lock

```c
// WRONG - may cause race conditions
void update_ui(float value) {
    lv_label_set_text_fmt(label, "%.1f", value);
}

// CORRECT - always lock from non-LVGL tasks
void update_ui(float value) {
    if (lvgl_port_lock(100)) {
        lv_label_set_text_fmt(label, "%.1f", value);
        lvgl_port_unlock();
    }
}
```

### 4. Missing swap_bytes for SPI Displays

**Symptoms:** Grainy/noisy appearance on anti-aliased fonts, color bleeding, washed-out colors.

```c
// WRONG - causes color artifacts on SPI displays
.flags = {
    .swap_bytes = false,  // Default
},

// CORRECT - fix RGB565 byte order for SPI
.flags = {
    .swap_bytes = true,
},
```

**Why:** ESP32 is little-endian, but SPI display controllers (ST7789, ILI9341, etc.) expect big-endian RGB565 data. Without byte swapping, the high/low bytes are reversed, causing color distortion that's most visible on anti-aliased edges of small fonts and icons.

## Screen Transitions

LVGL provides animated screen transitions via `lv_scr_load_anim()`:

```c
// Animated transition (may cause flickering on some displays)
lv_scr_load_anim(next_screen, LV_SCR_LOAD_ANIM_FADE_IN, 250, 0, false);

// Instant transition (no animation, no flickering)
lv_scr_load(next_screen);
```

**Flickering issue:** On some SPI displays, `lv_scr_load_anim()` can cause visual flickering or grainy artifacts during the transition. This is due to partial buffer updates during the animation.

**Recommendation:** If flickering occurs with animated transitions:
1. First try `lv_scr_load()` for instant switching
2. If animation is required, try different animation types (OVER_LEFT, MOVE_LEFT, etc.)
3. Increase buffer size if memory permits

## LVGL Port Task

The `esp_lvgl_port` component automatically creates a task that:
- Calls `lv_timer_handler()` periodically
- Manages the tick timer
- Handles display flushing

Default task config (from `ESP_LVGL_PORT_INIT_CONFIG()`):
- Stack size: 4KB
- Priority: 4
- Core affinity: tskNO_AFFINITY

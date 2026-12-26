# Display Buffers

## Using esp_lvgl_port (Recommended)

With `esp_lvgl_port`, buffer management is handled automatically. Configure via `lvgl_port_display_cfg_t`:

```c
const lvgl_port_display_cfg_t disp_cfg = {
    .io_handle = io_handle,      // REQUIRED: from esp_lcd_new_panel_io_spi()
    .panel_handle = panel_handle,
    .buffer_size = LCD_H_RES * 20,  // 20 rows per buffer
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

**Critical:** `io_handle` must NOT be NULL. Save the handle from `esp_lcd_new_panel_io_spi()` and pass it here.

## Buffer Sizing

Use 20-row partial buffers:

```c
#define LVGL_BUF_HEIGHT  20
.buffer_size = LCD_H_RES * LVGL_BUF_HEIGHT,  // 172 * 20 = 3440 pixels
```

**Why 20 rows:**
- Full-screen buffers (~214KB for double-buffer) exceed practical ESP32-C6 RAM limits
- 20-row double buffers use ~13KB total (3440 × 2 bytes × 2 buffers)
- Balances memory usage vs. flush overhead

**Why double buffering:**
- DMA sends buf1 to display while LVGL renders into buf2
- Overlaps transmission and rendering for better performance

## Manual Buffer Setup (LVGL 9 without esp_lvgl_port)

If not using esp_lvgl_port:

```c
#define LVGL_BUF_LEN  (LCD_H_RES * 20)

static uint8_t buf1[LVGL_BUF_LEN * sizeof(lv_color_t)];
static uint8_t buf2[LVGL_BUF_LEN * sizeof(lv_color_t)];

lv_display_t *disp = lv_display_create(LCD_H_RES, LCD_V_RES);
lv_display_set_buffers(disp, buf1, buf2, sizeof(buf1), LV_DISPLAY_RENDER_MODE_PARTIAL);
```

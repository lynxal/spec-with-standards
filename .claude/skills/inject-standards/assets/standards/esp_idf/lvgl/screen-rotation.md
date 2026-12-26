# Screen Rotation

## With esp_lvgl_port (Recommended)

When using `esp_lvgl_port`, rotation is configured in **two places**:

1. **Panel level** (in `lcd_panel_init`): Sets physical pixel addressing
2. **LVGL port config** (in `lvgl_port_display_cfg_t`): Additional transformation

### 90° Landscape Rotation (Verified Working)

```c
// Panel level - set before LVGL init
ESP_ERROR_CHECK(esp_lcd_panel_swap_xy(panel_handle, true));
ESP_ERROR_CHECK(esp_lcd_panel_mirror(panel_handle, true, true));

// Gap offset - swap X/Y for rotated orientation
ESP_ERROR_CHECK(esp_lcd_panel_set_gap(panel_handle, LCD_Y_OFFSET, LCD_X_OFFSET));
```

```c
// LVGL port config
const lvgl_port_display_cfg_t disp_cfg = {
    // ...
    .hres = LCD_V_RES,   // 320 (width in landscape)
    .vres = LCD_H_RES,   // 172 (height in landscape)
    .rotation = {
        .swap_xy = true,
        .mirror_x = false,
        .mirror_y = true,   // Corrects horizontal mirroring
    },
    .flags = {
        .swap_bytes = true,  // Required for SPI displays (RGB565 byte order)
    },
};
```

### Rotation Matrix (Waveshare ESP32-C6 1.47" LCD)

**Panel level settings** (`esp_lcd_panel_*`):

| Rotation | swap_xy | mirror_x | mirror_y |
|----------|---------|----------|----------|
| 0° (portrait) | false | true | false |
| 90° (landscape) | true | true | true |
| 180° | false | false | true |
| 270° | true | false | false |

**LVGL port `.rotation` settings** (to correct mirroring):

| Rotation | swap_xy | mirror_x | mirror_y |
|----------|---------|----------|----------|
| 0° (portrait) | false | true | false |
| 90° (landscape) | true | false | true |
| 180° | false | false | true |
| 270° | true | true | false |

**Note:** The LVGL port rotation settings may differ from panel settings because they work together. The combination above produces correct (non-mirrored) output.

## Resolution and Buffer Updates

When rotating to landscape, swap horizontal/vertical resolution:

```c
// Portrait (0°, 180°): 172x320
.hres = LCD_H_RES,  // 172
.vres = LCD_V_RES,  // 320

// Landscape (90°, 270°): 320x172
.hres = LCD_V_RES,  // 320
.vres = LCD_H_RES,  // 172
```

Update buffer size to use the larger dimension as width:

```c
// Landscape buffer
.buffer_size = LCD_V_RES * LVGL_BUF_HEIGHT,  // 320 * 20
```

## UI Layout After Rotation

When rotating to landscape, update UI container widths to match the new orientation:

```c
// Portrait: width = LCD_H_RES (172)
lv_obj_set_size(container, LCD_H_RES, LV_SIZE_CONTENT);

// Landscape: width = LCD_V_RES (320)
lv_obj_set_size(container, LCD_V_RES, LV_SIZE_CONTENT);
```

**Common mistake:** Using `LCD_H_RES` for container width after rotating to landscape results in content only filling half the screen width.

**Rule:** After 90°/270° rotation:
- Screen width = `LCD_V_RES` (was height)
- Screen height = `LCD_H_RES` (was width)

## Dynamic Rotation (LVGL 8 style)

For runtime rotation changes without esp_lvgl_port:

```c
void rotation_update_callback(lv_disp_drv_t *drv) {
    esp_lcd_panel_handle_t panel = (esp_lcd_panel_handle_t)drv->user_data;

    switch (drv->rotated) {
    case LV_DISP_ROT_NONE:
        esp_lcd_panel_swap_xy(panel, false);
        esp_lcd_panel_mirror(panel, true, false);
        break;
    case LV_DISP_ROT_90:
        esp_lcd_panel_swap_xy(panel, true);
        esp_lcd_panel_mirror(panel, true, true);
        break;
    case LV_DISP_ROT_180:
        esp_lcd_panel_swap_xy(panel, false);
        esp_lcd_panel_mirror(panel, false, true);
        break;
    case LV_DISP_ROT_270:
        esp_lcd_panel_swap_xy(panel, true);
        esp_lcd_panel_mirror(panel, false, false);
        break;
    }
}
```

**Note:** These values are calibrated for the Waveshare ESP32-C6 1.47" LCD module. Other displays may require different settings.

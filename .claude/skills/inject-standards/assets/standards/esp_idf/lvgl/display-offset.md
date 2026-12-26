# Display Offset

The ST7789 controller has 240×320 pixel memory, but the LBS147TC-IF15 panel is 172×320. Apply offsets in the flush callback:

```c
// ST7789.h
#define Offset_X 34
#define Offset_Y 0
```

```c
// LVGL_Driver.c - flush callback
esp_lcd_panel_draw_bitmap(panel_handle,
    offsetx1 + Offset_X, offsety1 + Offset_Y,
    offsetx2 + Offset_X + 1, offsety2 + Offset_Y + 1,
    color_map);
```

**Why Offset_X = 34:**
- Panel is centered in ST7789's 240-pixel width: (240 - 172) / 2 = 34
- Without offset, image appears shifted or clipped

**Note:** These offsets are specific to the Waveshare ESP32-C6 1.47" LCD module.

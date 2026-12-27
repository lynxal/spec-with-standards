# Display Offset

The ST7789 controller has 240×320 pixel memory, but the LBS147TC-IF15 panel shows only 172×320 of it. Tell the panel driver where the visible area starts:

```c
#define LCD_X_OFFSET  34
#define LCD_Y_OFFSET  0

ESP_ERROR_CHECK(esp_lcd_panel_set_gap(panel_handle, LCD_X_OFFSET, LCD_Y_OFFSET));
```

- The panel is centered in the controller's 240-pixel width: (240 - 172) / 2 = 34.
- Without the offset, the image appears shifted or clipped.
- Set the gap in one place only. Don't also add the offset in the flush callback.
- Swap the two values when the display is rotated to landscape (see `lvgl/screen-rotation`).

**Note:** These offsets are specific to the Waveshare ESP32-C6 1.47" LCD module.

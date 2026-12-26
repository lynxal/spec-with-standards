# ST7789 Initialization

Use the `Vernon_ST7789T` driver from Waveshare's ESP32-C6 1.47" LCD demo for the LBS147TC panel. Key adjustable parameters:

## Color Format

```c
// 0x3A: Interface Pixel Format
esp_lcd_panel_io_tx_param(io, 0x3A, (uint8_t []){0x55}, 1);  // RGB565 (16-bit)
// Use 0x66 for RGB666 (18-bit)
```

## Color Endianness

```c
esp_lcd_panel_dev_st7789t_config_t panel_config = {
    .rgb_endian = LCD_RGB_ENDIAN_BGR,  // or LCD_RGB_ENDIAN_RGB
    .bits_per_pixel = 16,
};
```

## VCOM Setting (Contrast)

```c
// 0xBB: VCOM voltage (affects contrast)
esp_lcd_panel_io_tx_param(io, 0xBB, (uint8_t []){0x1A}, 1);  // 1.175V default
// Range: 0x00-0x3F (lower = higher contrast)
```

**Note:** The full init sequence is in the demo's `Vernon_ST7789T.c`. The gamma curves and voltage settings are tuned for this specific panel.

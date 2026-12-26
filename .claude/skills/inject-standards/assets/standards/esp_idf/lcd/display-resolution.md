# Display Resolution

LBS147TC-IF15 panel specifications:

```c
#define EXAMPLE_LCD_H_RES      172    // Horizontal pixels (width)
#define EXAMPLE_LCD_V_RES      320    // Vertical pixels (height)
#define EXAMPLE_LCD_CMD_BITS   8      // SPI command bit width
#define EXAMPLE_LCD_PARAM_BITS 8      // SPI parameter bit width
```

## Orientation Modes

| Mode | Resolution | Use Case |
|------|------------|----------|
| Portrait (0°, 180°) | 172 × 320 | Default, tall layouts |
| Landscape (90°, 270°) | 320 × 172 | Wide layouts |

## Memory Calculations

- Pixels per frame: 172 × 320 = 55,040
- Bytes per frame (RGB565): 55,040 × 2 = 110,080 bytes
- Full double-buffer: ~214 KB (too large for ESP32-C6)

Use partial buffers instead (see `lvgl/display-buffers.md`).

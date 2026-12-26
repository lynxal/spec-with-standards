# SPI Configuration

Use SPI2 with 12MHz clock for the ST7789 display:

```c
#define LCD_HOST                   SPI2_HOST
#define EXAMPLE_LCD_PIXEL_CLOCK_HZ (12 * 1000 * 1000)
```

## GPIO Pin Mapping (Waveshare ESP32-C6 1.47" LCD)

| Signal | GPIO | Description |
|--------|------|-------------|
| SCLK | 7 | SPI clock |
| MOSI | 6 | SPI data out |
| CS | 14 | Chip select |
| DC | 15 | Data/Command |
| RST | 21 | Hardware reset |
| BK_LIGHT | 22 | Backlight PWM |

## SPI Bus Initialization

```c
spi_bus_config_t buscfg = {
    .sclk_io_num = PIN_LCD_SCLK,
    .mosi_io_num = PIN_LCD_MOSI,
    .miso_io_num = -1,
    .quadwp_io_num = -1,
    .quadhd_io_num = -1,
    .max_transfer_sz = LCD_H_RES * LVGL_BUF_HEIGHT * sizeof(uint16_t),
};

ESP_ERROR_CHECK(spi_bus_initialize(SPI2_HOST, &buscfg, SPI_DMA_CH_AUTO));
```

## SPI Panel IO Config

**Important:** Save `io_handle` as a module-level variable — it's required for LVGL integration.

```c
// Module-level variable (needed for lvgl_port_add_disp)
static esp_lcd_panel_io_handle_t io_handle = NULL;

esp_lcd_panel_io_spi_config_t io_config = {
    .dc_gpio_num = 15,
    .cs_gpio_num = 14,
    .pclk_hz = 12000000,
    .lcd_cmd_bits = 8,
    .lcd_param_bits = 8,
    .spi_mode = 0,
    .trans_queue_depth = 10,
};

ESP_ERROR_CHECK(esp_lcd_new_panel_io_spi(SPI2_HOST, &io_config, &io_handle));
```

**Note:** 12MHz is a conservative default for stability. ST7789 supports up to 80MHz if higher refresh rates are needed.

# Backlight PWM Control

Use LEDC for smooth backlight dimming on GPIO 22:

```c
#define EXAMPLE_PIN_NUM_BK_LIGHT  22
#define LEDC_TIMER_13_BIT         // 8192 duty levels
#define LEDC_FREQ_HZ              5000
```

## Initialization

```c
ledc_timer_config_t ledc_timer = {
    .duty_resolution = LEDC_TIMER_13_BIT,
    .freq_hz = 5000,
    .speed_mode = LEDC_LOW_SPEED_MODE,
    .timer_num = LEDC_TIMER_0,
    .clk_cfg = LEDC_AUTO_CLK
};
```

## Brightness Control (0-100%)

```c
void BK_Light(uint8_t brightness) {
    if (brightness > 100) brightness = 100;
    uint16_t duty = (brightness == 0) ? 0
                  : LEDC_MAX_DUTY - (81 * (100 - brightness));
    ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, duty);
    ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0);
}
```

**Usage:**
- `BK_Light(0)` — Off
- `BK_Light(50)` — Half brightness
- `BK_Light(100)` — Full brightness

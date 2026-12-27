# Backlight PWM Control

Drive the backlight with LEDC PWM so brightness can change smoothly. On the Waveshare ESP32-C6 1.47" LCD, the backlight is on GPIO 22.

## Initialization

```c
#define BACKLIGHT_GPIO      22
#define BACKLIGHT_FREQ_HZ   5000
#define BACKLIGHT_MAX_DUTY  ((1 << 13) - 1)   // 13-bit resolution: 0-8191

static esp_err_t backlight_init(void) {
    const ledc_timer_config_t timer = {
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .timer_num = LEDC_TIMER_0,
        .duty_resolution = LEDC_TIMER_13_BIT,
        .freq_hz = BACKLIGHT_FREQ_HZ,
        .clk_cfg = LEDC_AUTO_CLK,
    };
    esp_err_t ret = ledc_timer_config(&timer);
    if (ret != ESP_OK) return ret;

    const ledc_channel_config_t channel = {
        .gpio_num = BACKLIGHT_GPIO,
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .channel = LEDC_CHANNEL_0,
        .timer_sel = LEDC_TIMER_0,
        .duty = 0,
    };
    return ledc_channel_config(&channel);
}
```

## Brightness Control (0-100%)

```c
static esp_err_t backlight_set_percent(uint32_t percent) {
    if (percent > 100) return ESP_ERR_INVALID_ARG;

    esp_err_t ret = ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0,
                                  percent * BACKLIGHT_MAX_DUTY / 100);
    if (ret != ESP_OK) return ret;
    return ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0);
}
```

Start with the backlight off, and turn it on after the first frame is drawn so the user doesn't see random pixels.

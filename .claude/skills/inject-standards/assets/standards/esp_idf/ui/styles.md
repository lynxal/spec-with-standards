# UI Styles

Define reusable styles globally for consistency across screens:

```c
// In header (shared across screens)
extern lv_style_t style_text_muted;
extern lv_style_t style_title;
extern lv_style_t style_icon;
extern lv_style_t style_bullet;
```

## Standard Styles

```c
// Muted text (secondary information)
lv_style_init(&style_text_muted);
lv_style_set_text_opa(&style_text_muted, LV_OPA_90);

// Title text (larger font)
lv_style_init(&style_title);
lv_style_set_text_font(&style_title, &lv_font_montserrat_18);

// Icon styling (themed color)
lv_style_init(&style_icon);
lv_style_set_text_color(&style_icon, lv_theme_get_color_primary(NULL));
lv_style_set_text_font(&style_icon, &lv_font_montserrat_18);

// Bullet points (circular indicators)
lv_style_init(&style_bullet);
lv_style_set_border_width(&style_bullet, 0);
lv_style_set_radius(&style_bullet, LV_RADIUS_CIRCLE);
```

## Usage

```c
lv_obj_add_style(label, &style_title, 0);
lv_obj_add_style(secondary_text, &style_text_muted, 0);
```

**Note:** Initialize styles once in the main UI setup function, before creating any screens.

## Built-in LVGL Fonts

LVGL includes Montserrat fonts at specific sizes. Not all sizes are available:

**Available Montserrat sizes:** 8, 10, 12, 14, 16, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48

**Not available:** 18pt (use 16 or 20 instead)

**Maximum built-in:** 48pt. Larger sizes require custom font generation using LVGL's font converter.

Enable fonts in `sdkconfig.defaults`:

```
CONFIG_LV_FONT_MONTSERRAT_16=y
CONFIG_LV_FONT_MONTSERRAT_48=y
```

**Note:** After changing font config, delete `sdkconfig` and rebuild for changes to take effect.

## Scaling Fonts with Transform

To display text larger than 48pt without generating custom fonts, use LVGL's transform scaling:

```c
// Scale 48pt font to ~80pt (1.67x scale factor)
lv_obj_set_style_transform_scale(label, 428, 0);  // 256 = 1.0x, 428 ≈ 1.67x

// IMPORTANT: Set pivot to center to maintain alignment
lv_obj_set_style_transform_pivot_x(label, LV_PCT(50), 0);
lv_obj_set_style_transform_pivot_y(label, LV_PCT(50), 0);
```

**Scale factor calculation:** `scale_value = desired_multiplier * 256`

| Target Size | From 48pt | Scale Value |
|-------------|-----------|-------------|
| ~64pt | 1.33x | 341 |
| ~80pt | 1.67x | 428 |
| ~96pt | 2.0x | 512 |

**Pivot point:** Without setting the pivot, scaling happens from the top-left corner, causing the object to shift. Always set pivot to 50% for centered scaling.

**Trade-off:** Scaled fonts may appear slightly blurry compared to native font rendering. For crisp text at large sizes, use LVGL's font converter to generate custom fonts.

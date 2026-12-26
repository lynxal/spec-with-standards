# Display Size Adaptation

Categorize displays for responsive layouts:

```c
typedef enum {
    DISP_SMALL,   // < 320px width (172x320)
    DISP_MEDIUM,  // 320-480px width
    DISP_LARGE,   // > 480px width
} disp_size_t;

static disp_size_t disp_size;
```

## Font Selection

```c
static const lv_font_t *font_large;
static const lv_font_t *font_normal;

if (disp_size == DISP_SMALL) {
    font_large  = &lv_font_montserrat_18;
    font_normal = &lv_font_montserrat_12;
} else {
    font_large  = &lv_font_montserrat_24;
    font_normal = &lv_font_montserrat_16;
}
```

## Size-Dependent Values

| Element | DISP_SMALL | DISP_MEDIUM | DISP_LARGE |
|---------|------------|-------------|------------|
| Tab height | 45px | 60px | 70px |
| Large font | 18pt | 22pt | 24pt |
| Normal font | 12pt | 14pt | 16pt |

**Note:** A 172x320 display is DISP_SMALL.

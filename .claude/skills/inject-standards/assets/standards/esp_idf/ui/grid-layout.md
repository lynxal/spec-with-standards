# Grid Layout

Use LVGL's grid system for responsive widget positioning:

## Define Grid Structure

```c
// Single column, content-sized rows
static lv_coord_t col_dsc[] = {LV_GRID_FR(1), LV_GRID_TEMPLATE_LAST};
static lv_coord_t row_dsc[] = {
    LV_GRID_CONTENT,  // Row 0: auto-size
    5,                // Row 1: 5px spacer
    LV_GRID_CONTENT,  // Row 2: label
    40,               // Row 3: 40px input field
    LV_GRID_TEMPLATE_LAST
};

lv_obj_set_grid_dsc_array(container, col_dsc, row_dsc);
```

## Position Widgets

```c
// lv_obj_set_grid_cell(obj, col_align, col, col_span, row_align, row, row_span)
lv_obj_set_grid_cell(title,  LV_GRID_ALIGN_START,   0, 1, LV_GRID_ALIGN_CENTER, 0, 1);
lv_obj_set_grid_cell(label,  LV_GRID_ALIGN_START,   0, 1, LV_GRID_ALIGN_START,  2, 1);
lv_obj_set_grid_cell(input,  LV_GRID_ALIGN_STRETCH, 0, 1, LV_GRID_ALIGN_CENTER, 3, 1);
```

## Common Patterns

| Use Case | Column | Row |
|----------|--------|-----|
| Full-width | `LV_GRID_FR(1)` | - |
| Fixed size | `100` (pixels) | `40` |
| Auto-size | - | `LV_GRID_CONTENT` |
| Spacer | - | `5` (pixels) |

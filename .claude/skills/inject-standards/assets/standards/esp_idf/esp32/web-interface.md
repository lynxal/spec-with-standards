# ESP32 Web Interface

## Design Philosophy

Minimalist and memory-efficient. ESP32 has limited RAM (~300KB usable), so every byte counts.

## HTML Embedding

Embed HTML as `const char[]` in C code (no SPIFFS/LittleFS):

```c
static const char page_html[] =
"<!DOCTYPE html>"
"<html lang='en'>"
"<head>..."
"</head>"
"<body>..."
"</body>"
"</html>";
```

Benefits:
- No filesystem overhead or partition setup
- HTML compiled directly into flash
- Simpler build process

## Page Size Limits

- **Maximum ~30KB per page** (practical limit for HTTP server buffers)
- Use chunked transfer for pages approaching this limit:

```c
static esp_err_t send_html_chunked(httpd_req_t *req, const char *html) {
    const size_t chunk_size = 4096;  // 4KB chunks
    size_t len = strlen(html);
    size_t offset = 0;

    while (offset < len) {
        size_t to_send = (len - offset < chunk_size) ? len - offset : chunk_size;
        httpd_resp_send_chunk(req, html + offset, to_send);
        offset += to_send;
    }
    return httpd_resp_send_chunk(req, NULL, 0);  // End chunked response
}
```

## CSS Guidelines

Inline styles only. No external CSS files or frameworks.

```html
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.container { max-width: 800px; margin: 0 auto; padding: 20px; }
.card { background: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
.btn { padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer; }
</style>
```

Rules:
- System font stack (no web fonts)
- Simple color palette (2-3 colors)
- Card-based layout for mobile friendliness
- Minimal animations (only essential transitions)

## JavaScript Guidelines

Vanilla JavaScript only. No React, Vue, jQuery, or other libraries.

```javascript
// API calls with fetch()
fetch('/api/status')
  .then(r => r.json())
  .then(data => { /* update UI */ })
  .catch(e => console.error(e));

// Debounce rapid inputs (e.g., sliders)
clearTimeout(window.timeout);
window.timeout = setTimeout(() => {
  fetch('/api/output/level', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({level: value})
  });
}, 300);
```

Rules:
- Use `fetch()` for API calls (not XMLHttpRequest where possible)
- Debounce rapid user inputs
- Poll for status updates (`setInterval(updateStatus, 2000)`)
- Graceful error handling with user feedback

## Responsive Design

Mobile-first with viewport meta:

```html
<meta name='viewport' content='width=device-width, initial-scale=1.0'>
```

- `max-width: 800px` container with auto margins
- CSS Grid/Flexbox for layout (no floats)
- Touch-friendly button sizes (min 44px tap target)

## Page Structure

Standard navigation across all pages:

```html
<div class='nav'>
  <a href='/'>Dashboard</a>
  <a href='/wifi'>WiFi</a>
  <a href='/settings'>Settings</a>
  <a href='/ota'>Update</a>
</div>
```

Standard pages for IoT devices:
- `/` - Dashboard (main controls and status)
- `/wifi` - WiFi provisioning
- `/settings` - Configuration and password
- `/ota` - Firmware update

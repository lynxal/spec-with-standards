# ESP-IDF Build Setup

ESP-IDF is installed under `~/esp/`. Find the latest version:

```sh
IDF_DIR=$(ls -d ~/esp/v*/esp-idf 2>/dev/null | sort -V | tail -1)
source "$IDF_DIR/export.sh" > /dev/null 2>&1
```

Run all `idf.py` commands from `firmware/`.

```sh
# Build
idf.py build

# Flash (auto-detect port)
idf.py flash

# Flash + monitor
idf.py flash monitor

# Clean build
idf.py fullclean && idf.py build
```

- Target chip: ESP32-C6
- Always source `export.sh` before any `idf.py` call

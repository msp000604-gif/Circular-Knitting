# StitchLab — Pattern Designer

A fully static website for designing two-color knitting patterns for a circular knitting machine with 46 needles and 40 rows.

## Features (Version 1)

- 46 × 40 pixel grid (each pixel represents one stitch)
- White = `1`, red = `2`
- Click and drag / touchscreen support
- Undo, redo, mirror, and clear
- Image import (automatically converts black/dark colors to red and light colors to white)
- Save and open JSON project files
- Automatic saving in the browser on the same device
- Download `pattern.h` containing the Arduino `PATTERN` constant
- Export order: **bottom image row first, from right to left within each row**

> This is the first version of the pattern design website. The machine cannot yet be controlled directly from the browser. USB/Wi-Fi communication requires further development.

## Publishing via GitHub Pages

1. Create a **public** repository, for example `knitting-pattern-designer`.
2. Upload `index.html`, `style.css`, `app.js`, `README.md`, and `.nojekyll` directly to the root directory of your repository. **Do not upload the ZIP file itself.**
3. Go to **Settings → Pages → Build and deployment**.
4. Select **Deploy from a branch**, choose the `main` branch and `/(root)` folder, and click **Save**.
5. Your website will be accessible at `https://<your-username>.github.io/knitting-pattern-designer/`.

## Using the Arduino Code

Place the downloaded `pattern.h` file in the same folder as the Arduino `.ino` file. In the `.ino` file, `NEEDLES_PER_REV` must be defined **before** including the header file:

```cpp
#include <avr/pgmspace.h>
const unsigned int NEEDLES_PER_REV = 46;
#include "pattern.h"
```

Remove the existing duplicate declarations of `PATTERN_ROWS` and `PATTERN` from the Arduino program. The current firmware reads the pattern from `PROGMEM` and therefore cannot receive patterns directly from the website in real time.

## Important Assumption

The website displays row 1 at the top. The first row in the generated Arduino code corresponds to the **bottom** row of the screen. Within each row, the **rightmost** stitch comes first. This follows the provided specifications. Verify the physical starting position and rotation direction of the knitting machine using a small test pattern before knitting with yarn.

## Development

No build step or external libraries are required. Open `index.html` in a browser or use a local web server. GitHub Pages serves the files directly. Edit `style.css` to customize the appearance and `app.js` to modify functionality and machine settings.

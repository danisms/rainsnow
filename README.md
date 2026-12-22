<div align="center">

<img src="https://raw.githubusercontent.com/danisms/rainsnow/main/public/logo-readme.png" alt="Rainsnow logo" width="128" height="128">

# ❄️ Rainsnow

**Let it snow on your website for the winter holidays, and give your visitors a campfire to play with.**

[![npm version](https://img.shields.io/npm/v/rainsnow.svg)](https://www.npmjs.com/package/rainsnow)
[![license](https://img.shields.io/npm/l/rainsnow.svg)](./LICENSE)

[GitHub repository](https://github.com/danisms/rainsnow) · [npm package](https://www.npmjs.com/package/rainsnow) · [Report an issue](https://github.com/danisms/rainsnow/issues)

</div>

Rainsnow adds a gentle snowfall to any page with a single import. A small campfire sits in the bottom-left corner as a switch: light it with a torch to melt the snow, or douse it with a bucket to bring the snow back. The visitor's choice is remembered the next time they visit.

- **One line to use.** No setup, no markup required.
- **Easy to configure.** Change the amount, size, speed and color of the snow, and the size and position of the switch, with a small block of JSON.
- **Seasonal.** By default the snow only runs from 1 December to 29 February. You can choose any period of the year, even one that crosses New Year, or run it all year.
- **Zero dependencies.** About 25 kB of unminified JavaScript (7.7 kB gzipped) plus about 546 kB of image files.
- **Works everywhere modern JS does.** Vite, webpack, Parcel, Rspack, a CDN, or plain HTML.
- **Respects your visitors.** The on/off switch is saved in `localStorage`.
- **Scope it if you like.** Snow over the whole page, or inside a single container.

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [How the campfire switch works](#how-the-campfire-switch-works)
- [Configuration](#configuration)
- [Seasonal period](#seasonal-period)
- [Snow inside one area](#snow-inside-one-area)
- [Frameworks (React, Next.js, Vue)](#frameworks-react-nextjs-vue)
- [Advanced: the `Snow` class](#advanced-the-snow-class)
- [Troubleshooting](#troubleshooting)
- [Browser support](#browser-support)
- [Known limitations](#known-limitations)
- [Development](#development)
- [License](#license)

## Install

```bash
npm install rainsnow
```

Or skip the install and load it from a CDN (see below).

## Quick start

Pick whichever matches your project. Importing the package is all it takes: the snow and the campfire switch start automatically with sensible defaults.

> **Seeing nothing?** By default the snow only appears from **1 December to 29 February**. Outside those dates Rainsnow does nothing at all: no snow and no campfire. To try it at any time of year, see [Seasonal period](#seasonal-period).

### With a bundler (Vite, webpack, Parcel, Rspack)

```js
// main.js (your app's entry file)
import "rainsnow";
```

The bundler finds the campfire and cursor images and copies them into your build for you.

**Using Vite?** Add this to your `vite.config.js`. Without it, the campfire and cursor images are missing in the dev server (`npm run dev`):

```js
import { defineConfig } from "vite";

export default defineConfig({
	optimizeDeps: { exclude: ["rainsnow"] },
});
```

### From a CDN (plain HTML, no build step)

```html
<script
	type="module"
	src="https://cdn.jsdelivr.net/npm/rainsnow@1/src/scripts/main.js"
></script>
```

`unpkg` works too: `https://unpkg.com/rainsnow@1/src/scripts/main.js`.

The `@1` pins you to version 1.x, so you get fixes but never a breaking change. The images load from the same CDN automatically.

### Plain HTML with `node_modules`

If you serve your `node_modules` folder directly:

```html
<script type="module" src="/node_modules/rainsnow/src/scripts/main.js"></script>
```

The `type="module"` attribute is required.

## How the campfire switch works

When the page loads during the snow period (by default 1 December to 29 February, see [Seasonal period](#seasonal-period)), snow starts falling and an unlit campfire appears fixed to the bottom-left corner. Snowflakes are released one after another, so the snowfall builds up gradually (you can speed this up, see [Configuration](#configuration)).

| Snow is…    | Campfire shows… | Cursor over it | Click to…                              |
| ----------- | --------------- | -------------- | -------------------------------------- |
| **Falling** | Unlit campfire  | Torch          | Light the fire and melt the snow       |
| **Off**     | Lit campfire    | Water bucket   | Douse the fire and bring the snow back |

The choice is saved in `localStorage` (under the key `snowEnabled` unless you change it), so it sticks between visits. Snow is **on** by default for first-time visitors.

To reset the saved choice while testing:

```js
localStorage.removeItem("snowEnabled");
```

## Configuration

Rainsnow works with no configuration. To change anything, give it a block of settings **before it loads**. You only need to list the settings you want to change; everything else keeps its default.

### Setting your options

**Option 1: a JSON block in your HTML (works with every way of loading `rainsnow`).**

```html
<script type="application/json" id="rainsnow-config">
	{
		"snow": { "amount": 60, "color": "#bfe3ff" },
		"switch": { "left": "20px" }
	}
</script>

<script
	type="module"
	src="https://cdn.jsdelivr.net/npm/rainsnow@1/src/scripts/main.js"
></script>
```

The `id` must be exactly `rainsnow-config`, and the contents must be strict JSON: double quotes, no comments, no trailing commas.

**Option 2: a JavaScript object.**

```html
<script>
	window.rainsnowConfig = {
		snow: { amount: 60, color: "#bfe3ff" },
		switch: { left: "20px" },
	};
</script>
<script type="module" src="…/rainsnow/src/scripts/main.js"></script>
```

If you provide both, `window.rainsnowConfig` is used and the JSON block is ignored. Settings are read once, when `rainsnow` loads, so reload the page after changing them.

### All options

These are the defaults. Every value is optional.

```json
{
	"rainSnow": true,
	"rainSnowFrom": "1 December",
	"rainSnowTo": "29 February",
	"containerId": "snow-container",
	"storageName": "snowEnabled",
	"snow": {
		"amount": 100,
		"size": { "min": 0, "max": 5 },
		"randomizeSize": true,
		"speed": { "min": 0.5, "max": 1.8 },
		"color": "white",
		"posX": null,
		"posY": null,
		"revealTiming": 2,
		"disposeTiming": 0.5
	},
	"switch": {
		"width": "60px",
		"height": "60px",
		"left": "10px",
		"bottom": "10px",
		"display": "flex"
	}
}
```

| Option                             | Default            | What it does                                                                                                                                          |
| ---------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rainSnow`                         | `true`             | Master switch. `false` turns everything off, with no snow and no campfire switch, whatever the dates.                                                 |
| `rainSnowFrom`                     | `"1 December"`     | First day of the yearly snow period. `null` means there is no period and it runs all year. See [Seasonal period](#seasonal-period).                   |
| `rainSnowTo`                       | `"29 February"`    | Last day of the yearly snow period (this day is included). `null` means there is no period.                                                           |
| `containerId`                      | `"snow-container"` | The `id` of the element the snow should stay inside. If no element has this id, snow covers the whole window.                                         |
| `storageName`                      | `"snowEnabled"`    | The `localStorage` key that remembers the visitor's on/off choice. Change it if you want a separate setting from other sites on the same domain.      |
| `snow.amount`                      | `100`              | How many snowflakes there are.                                                                                                                        |
| `snow.size.min`, `snow.size.max`   | `0`, `5`           | Snowflake size in pixels. Each flake gets a random size in this range.                                                                                |
| `snow.randomizeSize`               | `true`             | Gives each flake a new random size from `snow.size` every time it returns to the top. `false` keeps its first size.                                   |
| `snow.speed.min`, `snow.speed.max` | `0.5`, `1.8`       | How fast flakes fall, in pixels per tick (60 ticks a second). Each flake gets a random speed in this range.                                           |
| `snow.color`                       | `"white"`          | Snowflake color. Any CSS color works (`"#bfe3ff"`, `"rgb(200 230 255)"`).                                                                             |
| `snow.posX`                        | `null`             | Where each flake first appears, horizontally, in pixels. `null` spreads them randomly across the width.                                               |
| `snow.posY`                        | `null`             | Where each flake first appears, vertically, in pixels. `null` starts at the top.                                                                      |
| `snow.revealTiming`                | `2`                | Seconds between each flake starting to fall. The snowfall takes `amount × revealTiming` seconds to fully build up (by default 100 × 2 = 200 seconds). |
| `snow.disposeTiming`               | `0.5`              | Seconds between each flake being removed when the visitor turns the snow off. By default the last flake disappears after about 50 seconds.            |
| `switch.width`                     | `"60px"`           | Width of the campfire switch. The torch and bucket cursor scale with it.                                                                              |
| `switch.height`                    | `"60px"`           | Height of the switch. Percentages are measured against the window height.                                                                             |
| `switch.left`                      | `"10px"`           | Distance from the left edge of the window.                                                                                                            |
| `switch.bottom`                    | `"10px"`           | Distance from the bottom edge of the window.                                                                                                          |
| `switch.display`                   | `"flex"`           | The CSS `display` of the switch. Use `"none"` to hide the campfire (visitors then have no way to turn the snow off).                                  |

Notes:

- Switch values are CSS strings, so include the unit: `"72px"`, not `72`.
- The campfire artwork is square, so keep `switch.width` and `switch.height` the same (both `"60px"` by default) or the picture is cropped. A percentage height changes with the window size.
- `snow.posX` and `snow.posY` only decide where each flake first appears. After a flake reaches the bottom it returns to the top at a random position, with a new size if `snow.randomizeSize` is `true`.
- Most settings are not validated, so a wrong type (for example text for `amount`) gives unpredictable results. The exception is the two period dates: if one cannot be read, a warning is printed in the console.

### Examples

**A quick, light snowfall:**

```json
{
	"snow": {
		"amount": 60,
		"revealTiming": 0.2,
		"size": { "min": 2, "max": 4 },
		"color": "#dff1ff"
	}
}
```

**A bigger campfire, moved up and away from the corner:**

```json
{
	"switch": {
		"width": "72px",
		"height": "72px",
		"left": "20px",
		"bottom": "80px"
	}
}
```

**Snow only inside an element with the id `hero`:**

```json
{ "containerId": "hero" }
```

## Seasonal period

Rainsnow only runs during a period of the year that repeats every year. By default that is **1 December to 29 February**. Outside it, Rainsnow does nothing at all: no snow and no campfire switch.

Set your own period with `rainSnowFrom` and `rainSnowTo`:

```json
{ "rainSnowFrom": "20 December", "rainSnowTo": "6 January" }
```

How it works:

- **Both dates are needed.** If either one is missing or `null`, there is no period and Rainsnow runs all year.
- **Both end days are included.** With `"1 December"` to `"29 February"`, snow runs on 1 December and on the last day of February.
- **A period can cross New Year.** `"1 December"` to `"29 February"` (the default) and `"20 December"` to `"6 January"` both work. If the end date comes earlier in the calendar than the start date, the period continues over New Year.
- **Only the day and month count.** The year is ignored, so the period repeats every year. `29 February` is accepted, and in a year without one the period simply ends on the last day of February.
- **"Today" is the visitor's date.** It comes from the visitor's device, in their time zone.
- **Accepted formats:** `1 December`, `1st December`, `1st of December`, `December 1`, `Dec 1st` and `1 dec`, in any letter case. The day must exist (`31 April` is rejected), and a year is not accepted (`1 December 2026` is rejected).
- **A date that cannot be read** (for example a misspelt month) prints a warning in the console, and Rainsnow runs all year instead. A typo never silently turns the snow off.
- **`"rainSnow": false` overrides everything.** It turns Rainsnow off, whatever the dates.

Examples:

Run all year (also handy for testing in July):

```json
{ "rainSnowFrom": null, "rainSnowTo": null }
```

Christmas week only:

```json
{ "rainSnowFrom": "20 December", "rainSnowTo": "31 December" }
```

Switch it off without removing it:

```json
{ "rainSnow": false }
```

## Snow inside one area

By default the snow covers the whole window. To keep it inside a specific element, give that element the id `snow-container` (or any id you choose with the `containerId` option):

```html
<div
	id="snow-container"
	style="position: relative; overflow: hidden; height: 400px"
>
	<!-- your hero section, banner, card… -->
</div>

<script type="module" src="…/rainsnow/src/scripts/main.js"></script>
```

Tips:

- The element must exist **before** `rainsnow` is imported. Rainsnow looks for it once, when it loads.
- Give the container `position: relative` so the snow lines up with it. The snow is clipped to the container's size, so `overflow: hidden` is optional.
- The campfire switch stays fixed to the window either way.

### Page size and resizing

The snow never changes the size of your page. If your page scrolls, snow falls over the whole scrollable area. If it doesn't scroll, the snow can't make it scroll. When the window is resized, the snow restarts at the new size.

## Frameworks (React, Next.js, Vue)

Rainsnow touches `document` and `localStorage` as soon as it loads, so it must only be imported **in the browser**, after your component has mounted. Importing it at the top of a server-rendered file will fail with `document is not defined`.

Importing more than once is safe: the module only runs the first time.

To configure it in a framework, set `window.rainsnowConfig` **right before** a dynamic `import()`. Do not set it next to a normal top-of-file `import "rainsnow"`: imports run first, so the settings would arrive too late.

**React**

```jsx
import { useEffect } from "react";

export default function Snowfall() {
	useEffect(() => {
		window.rainsnowConfig = { snow: { amount: 60 } }; // optional
		import("rainsnow");
	}, []);
	return null;
}
```

**Next.js** (App Router): the same component, with `"use client";` as the first line of the file.

**Vue / Nuxt**

```vue
<script setup>
import { onMounted } from "vue";

onMounted(() => {
	window.rainsnowConfig = { snow: { amount: 60 } }; // optional
	import("rainsnow");
});
</script>
```

In Nuxt, put this in a client-only component or plugin.

## Advanced: the `Snow` class

If you want snowflakes **without** the campfire switch, or want to control them yourself, import the `Snow` class directly. Importing it does not start any snowfall, add the switch, or read any configuration.

```js
import { Snow } from "rainsnow/snow";

const flake = new Snow(
	200, // x: starting position in px
	0, // y: starting position in px
	4, // size in px (default 5)
	1.2, // speed: px moved per tick, 60 ticks a second (default 1)
	"white", // any CSS color (default "white")
	document.getElementById("my-area"), // container element, or null for the page
	{ minSize: 2, maxSize: 5 }, // optional: new random size on each return to the top
);

flake.start(); // begin falling
flake.dispose(); // stop and remove it from the page
```

A flake that reaches the bottom jumps back to the top at a random horizontal position, so it falls forever until you call `dispose()`.

The last argument is optional. Without it, a flake keeps the same size. With `minSize` or `maxSize` set, its size changes each time it returns to the top; add `randomizeSize: false` to turn that off.

## Troubleshooting

**Nothing happens.**
Open the browser console. Make sure the script tag has `type="module"`. If you are developing locally, serve the page over `http://` (for example `npx serve .`); ES modules do not load from `file://`.

**Nothing appears, not even the campfire.**
Check today's date against the snow period. By default Rainsnow only runs from 1 December to 29 February, and `"rainSnow": false` turns it off completely. To test at any time of year, set both `rainSnowFrom` and `rainSnowTo` to `null`.

**The snow shows up at the wrong time of year.**
Look in the console for a warning starting `rainsnow: could not read rainSnowFrom`. It means one of your dates was not understood (for example a misspelt month), so the snow runs all year. Also remember that the dates are checked against the visitor's device clock.

**My settings are ignored.**
Check that the JSON block has the exact id `rainsnow-config`, appears in the page, and is valid JSON. If it is not valid, the console shows `rainsnow: could not read #rainsnow-config, using default.` Also check that `window.rainsnowConfig` is set **before** `rainsnow` loads (see [Frameworks](#frameworks-react-nextjs-vue)), that no `window.rainsnowConfig` is overriding your JSON block, and that you reloaded the page after changing the settings.

**Snow was working, then stopped, and the campfire is lit.**
A previous visitor (you) clicked the switch and the choice was saved. Run `localStorage.removeItem("snowEnabled")` (or your own `storageName`) and reload.

**The snow takes ages to fill the screen.**
Flakes start one at a time. Lower `snow.revealTiming` (for example `0.2`), or lower `snow.amount`.

**The campfire looks cut off or stretched.**
Give `switch.width` and `switch.height` the same value, such as `"60px"`.

**`document is not defined` or `window is not defined`.**
You imported `rainsnow` during server-side rendering. Import it after mount; see [Frameworks](#frameworks-react-nextjs-vue).

**The campfire or cursor images are missing in the Vite dev server.**
Add `optimizeDeps: { exclude: ["rainsnow"] }` to your `vite.config.js` and restart the dev server. See [With a bundler](#with-a-bundler-vite-webpack-parcel-rspack).

**The campfire or cursor images are missing (404s) when using plain HTML.**
Load the script from a CDN, or make sure `node_modules/rainsnow/src/assets/` is served alongside the script. The images are found relative to the script file.

**Snow only covers part of the page.**
Check whether an element with the id `snow-container` (or your `containerId`) exists on your page. If it does, the snow is staying inside it by design.

## Browser support

All current evergreen browsers (Chrome, Edge, Firefox, Safari). It needs ES modules, `import.meta.url`, Pointer Events, and `localStorage`.

## Known limitations

- **Settings are read once.** Changing them requires a page reload.
- **Little validation.** Wrong types or units in your settings are not checked. Only the two period dates are, with a console warning.
- **The period uses the visitor's device date.** A visitor whose clock is wrong sees the snow at the wrong time.
- **Periods are day and month only.** The year is ignored, so a period repeats every year.
- **The switch can only be positioned from the left and bottom edges.**
- **No teardown.** There is no public `destroy()` for the default snowfall. Removing your component will not remove the snow.
- **Client-side only.** It cannot run during server-side rendering.
- **Content Security Policy.** The switch styles are injected as a `<style>` tag at runtime. A strict `style-src` policy without `'unsafe-inline'` will block them.
- **Page size is measured at load and on resize.** If your content changes size later without the window being resized (for example, images loading in), resize the window or reload to make the snow match.
- **Needs `localStorage`.** Browsers or embeds that block storage may stop it from working.

Ideas and pull requests for any of these are welcome on [GitHub](https://github.com/danisms/rainsnow).

## Development

The source code lives on [GitHub](https://github.com/danisms/rainsnow).

```bash
git clone https://github.com/danisms/rainsnow.git
cd rainsnow
npx serve .
```

Then open the URL it prints and the demo `index.html` will load. The default settings live in `src/scripts/config.mjs`.

## License

[MIT](./LICENSE) © Daniel C. Opute

Built with love by Daniel C. Opute. Happy holidays! ❄️

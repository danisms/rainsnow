# 🔥 rainsnow

**Let it snow on your website for the winter holidays, and give your visitors a campfire to play with.**

[![npm version](https://img.shields.io/npm/v/rainsnow.svg)](https://www.npmjs.com/package/rainsnow)
[![license](https://img.shields.io/npm/l/rainsnow.svg)](./LICENSE)

`rainsnow` adds a gentle snowfall to any page with a single import. A small campfire sits in the bottom-left corner as a switch: light it with a torch to melt the snow, or douse it with a bucket to bring the snow back. The visitor's choice is remembered the next time they visit.

- **One line to use.** No setup, no config, no markup required.
- **Zero dependencies.** About 6 kB of JavaScript (2.2 kB gzipped) plus about 545 kB of image files.
- **Works everywhere modern JS does.** Vite, webpack, Parcel, Rspack, a CDN, or plain HTML.
- **Respects your visitors.** The on/off switch is saved in `localStorage`.
- **Scope it if you like.** Snow over the whole page, or inside a single container.

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [How the campfire switch works](#how-the-campfire-switch-works)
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

Pick whichever matches your project. Importing the package is all it takes: the snow and the campfire switch start automatically.

### With a bundler (Vite, webpack, Parcel, Rspack)

```js
// main.js (your app's entry file)
import "rainsnow";
```

The bundler finds the campfire and cursor images and copies them into your build for you.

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

When the page loads, snow starts falling and an unlit campfire appears fixed to the bottom-left corner. Snowflakes are released gradually, so the snowfall builds up over time.

| Snow is… | Campfire shows… | Cursor over it | Click to… |
| --- | --- | --- | --- |
| **Falling** | Unlit campfire | Torch | Light the fire and melt the snow |
| **Off** | Lit campfire | Water bucket | Douse the fire and bring the snow back |

The choice is saved in `localStorage` under the key `snowEnabled`, so it sticks between visits. Snow is **on** by default for first-time visitors.

To reset the saved choice while testing:

```js
localStorage.removeItem("snowEnabled");
```

## Snow inside one area

By default the snow covers the whole window. To keep it inside a specific element, give that element the id `snow-container`:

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

- The element must exist **before** `rainsnow` is imported. `rainsnow` looks for it once, when it loads.
- Give the container `position: relative` and `overflow: hidden` so flakes stay inside it.
- The campfire switch stays fixed to the bottom-left of the window either way.

## Frameworks (React, Next.js, Vue)

`rainsnow` touches `document` and `localStorage` as soon as it loads, so it must only be imported **in the browser**, after your component has mounted. Importing it at the top of a server-rendered file will fail with `document is not defined`.

Importing more than once is safe: the module only runs the first time.

**React**

```jsx
import { useEffect } from "react";

export default function Snowfall() {
  useEffect(() => {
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
  import("rainsnow");
});
</script>
```

In Nuxt, put this in a client-only component or plugin.

## Advanced: the `Snow` class

If you want snowflakes **without** the campfire switch, or want to control them yourself, import the `Snow` class directly. Importing it does not start any snowfall or add the switch.

```js
import { Snow } from "rainsnow/snow";

const flake = new Snow(
  200, // x: starting position in px
  0,   // y: starting position in px
  4,   // size in px (default 5)
  1.2, // speed: px moved per tick, 60 ticks a second (default 1)
  "white", // any CSS color (default "white")
  document.getElementById("my-area"), // container element, or null for the page
);

flake.start();   // begin falling
flake.dispose(); // stop and remove it from the page
```

A flake that reaches the bottom jumps back to the top at a random horizontal position, so it falls forever until you call `dispose()`.

## Troubleshooting

**Nothing happens.**
Open the browser console. Make sure the script tag has `type="module"`. If you are developing locally, serve the page over `http://` (for example `npx serve .`); ES modules do not load from `file://`.

**Snow was working, then stopped, and the campfire is lit.**
A previous visitor (you) clicked the switch and the choice was saved. Run `localStorage.removeItem("snowEnabled")` and reload.

**`document is not defined` or `window is not defined`.**
You imported `rainsnow` during server-side rendering. Import it after mount; see [Frameworks](#frameworks-react-nextjs-vue).

**The campfire or cursor images are missing (404s) when using plain HTML.**
Load the script from a CDN, or make sure `node_modules/rainsnow/src/assets/` is served alongside the script. The images are found relative to the script file.

**Snow only covers part of the page.**
Check whether an element with the id `snow-container` exists on your page. If it does, the snow is staying inside it by design.

## Browser support

All current evergreen browsers (Chrome, Edge, Firefox, Safari). It needs ES modules, `import.meta.url`, Pointer Events, and `localStorage`.

## Known limitations

- **No options yet.** The number of flakes, their color, and the switch position are fixed.
- **No teardown.** There is no public `destroy()` for the default snowfall. Removing your component will not remove the snow.
- **Client-side only.** It cannot run during server-side rendering.
- **Content Security Policy.** The switch styles are injected as a `<style>` tag at runtime. A strict `style-src` policy without `'unsafe-inline'` will block them.
- **Needs `localStorage`.** Browsers or embeds that block storage may stop it from working.

Ideas and pull requests for any of these are welcome.

## Development

```bash
git clone https://github.com/danisms/rainsnow.git
cd rainsnow
npx serve .
```

Then open the URL it prints and the demo `index.html` will load. To check exactly what will be published to npm:

```bash
npm pack --dry-run
```

## License

[MIT](./LICENSE) © Daniel C. Opute

Built with love by Daniel C. Opute. Happy Holidays! ❄️

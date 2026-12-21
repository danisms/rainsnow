# Vendored libraries

These two files are loaded by `docs.html` to render `README.md`. They are copies of the files published on npm, so the docs page makes no requests to a CDN.

| File | Package | Version | License | Copied from |
| --- | --- | --- | --- | --- |
| `marked.esm.js` | [marked](https://www.npmjs.com/package/marked) | 18.4.0 | MIT | `lib/marked.esm.js` |
| `purify.es.js` | [DOMPurify](https://www.npmjs.com/package/dompurify) | 3.5.0 | MPL-2.0 OR Apache-2.0 | `dist/purify.es.mjs` |

License texts: `LICENSE-marked`, `LICENSE-dompurify-Apache-2.0`, `LICENSE-dompurify-MPL-2.0`. Keep them next to the code.

## Changes made to the originals

1. The last line, `//# sourceMappingURL=...`, was removed (the map files are not included, so browsers would log a 404 in dev tools).
2. `purify.es.mjs` was renamed `purify.es.js`, because some web servers do not serve `.mjs` files as JavaScript, which makes browsers refuse to load them.

Nothing else was changed.

## SHA-256 of the files in this folder

```
6f442739ddfb15f95ff4fa06f5f8f0c771c2955090b9512cd3895415fcb3215e  marked.esm.js
7d86ceda137fff72b0726a35241e92b6edb5610349d04992b625e48ee9871244  purify.es.js
```

## Updating

DOMPurify is a security library, so check for new releases now and then (https://github.com/cure53/DOMPurify/releases).

```bash
mkdir /tmp/vendor-update && cd /tmp/vendor-update
npm init -y
npm install marked@NEW_VERSION dompurify@NEW_VERSION
cp node_modules/marked/lib/marked.esm.js      YOUR_PROJECT/public/vendor/marked.esm.js
cp node_modules/dompurify/dist/purify.es.mjs  YOUR_PROJECT/public/vendor/purify.es.js
```

Then delete the final `//# sourceMappingURL=...` line from both files, replace the license files if they changed, and update the versions and checksums in this file.

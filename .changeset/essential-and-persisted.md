---
"@garage/screen-schema": minor
---

A screen element may be marked `essential`: an app that cannot draw it itself (its renderer is too old, or it lacks the component) does not get the screen, and its fallback does not count. New `missingEssential`. `minRendererFor` asks for the renderer that draws an essential element itself.

New `sha256Hex`, `persistedExtension` and `sendPersisted`: an app sends a query by its hash, and again with its text only when the gateway has not seen it.

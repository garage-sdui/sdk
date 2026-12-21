---
"@garage/screen-schema": minor
"@garage/renderer": minor
"@garage/components-web": minor
"@garage/components-native": minor
---

The server fills a screen in. `finishLayout` puts each value into the prop that reads it, in words for the person's locale, takes out what does not show, and names what could not be loaded on the element that needed it. It also names every essential element whose data failed. An app is sent a layout with no raw data beside it: only what a person types is still a binding.

`ScreenAnswer` has no `data` or `problems`, `ScreenView` takes no `me`, and `initialState` takes only the layout. `problemFor` and `keepOnly` are gone.

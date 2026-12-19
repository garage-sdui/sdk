---
"@garage/registry": minor
---

`pickVersion` takes an optional `accepts` test on the viewer. A version it refuses is passed over like one the app's renderer is too old for: the rolling version gives way to the live one, the live one to the newest older published one that fits.

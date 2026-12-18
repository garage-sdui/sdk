# @garage/screen-schema

## 0.1.1

### Patch Changes

- Team components reach only the apps that have them. `specFor` takes the app's list of team components (from `ctx.teamComponents`) and sends the fallback to an app built without one. A team component that is sent keeps a fallback made of core components, so an app that lacks it after all draws that instead of nothing. `garage-team-components` also writes `types.ts`, the list of team component types the app was built with, for the app to send.

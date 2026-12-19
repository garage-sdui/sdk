# @garage/screen-schema

## 0.3.0

### Minor Changes

- A module file names the repository its screens are in (`repo`, and `screensDir` if it is not `screens`), so Studio knows where to open a pull request. `garage rollout <screen> --env <env> --percent N` sends what is rolling out to more people (100 is everyone), and `--stop` stops it.

## 0.2.2

### Patch Changes

- Updated dependencies
  - @garage/contracts@0.2.2

## 0.2.1

### Patch Changes

- Updated dependencies
  - @garage/contracts@0.2.1

## 0.2.0

### Minor Changes

- 170b94b: Component contracts: one JSON file for each component version (`core.Card.v1`, `vehicles.VinCard.v1`) in `sdk/contracts`, with name forms (`canonicalType`), a check that a change only adds, and generated props types. The core contracts are generated from the Zod definitions.

### Patch Changes

- Updated dependencies [170b94b]
  - @garage/contracts@0.2.0

## 0.1.1

### Patch Changes

- Team components reach only the apps that have them. `specFor` takes the app's list of team components (from `ctx.teamComponents`) and sends the fallback to an app built without one. A team component that is sent keeps a fallback made of core components, so an app that lacks it after all draws that instead of nothing. `garage-team-components` also writes `types.ts`, the list of team component types the app was built with, for the app to send.

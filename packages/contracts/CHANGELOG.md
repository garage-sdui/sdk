# @garage/contracts

## 0.2.2

### Patch Changes

- The contracts are held in a JavaScript module instead of read from a file, so a browser bundle (the web app, Studio) can include them.

## 0.2.1

### Patch Changes

- `coreIds()` lists the core components' ids, for a server that sends them as the list an app contains. `garage-team-components` reads each team package's `ids.json` and writes the full ids to `types.ts`.

## 0.2.0

### Minor Changes

- 170b94b: Component contracts: one JSON file for each component version (`core.Card.v1`, `vehicles.VinCard.v1`) in `sdk/contracts`, with name forms (`canonicalType`), a check that a change only adds, and generated props types. The core contracts are generated from the Zod definitions.

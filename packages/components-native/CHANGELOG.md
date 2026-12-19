# @garage/components-native

## 0.2.5

### Patch Changes

- Updated dependencies [a17f141]
  - @garage/screen-schema@0.4.0
  - @garage/renderer@0.1.7

## 0.2.4

### Patch Changes

- Updated dependencies
  - @garage/contracts@0.2.3
  - @garage/screen-schema@0.3.1
  - @garage/renderer@0.1.6

## 0.2.3

### Patch Changes

- Updated dependencies
  - @garage/screen-schema@0.3.0
  - @garage/renderer@0.1.5

## 0.2.2

### Patch Changes

- Updated dependencies
  - @garage/contracts@0.2.2
  - @garage/screen-schema@0.2.2
  - @garage/renderer@0.1.4

## 0.2.1

### Patch Changes

- Updated dependencies
  - @garage/contracts@0.2.1
  - @garage/screen-schema@0.2.1
  - @garage/renderer@0.1.3

## 0.2.0

### Minor Changes

- Apps can say which components they contain: `registeredIds()` lists them by full id (`core.Card.v1`, `vehicles.VinCard.v1`), and a screen may spell a component's name any way (`vehicles.VinCard` or `vehicles.VinCard.v1`). `registerComponent` refuses a name that is not a component name. The screen checker knows the components teams own from `@garage/contracts`. `hasFromList` turns the list an app sends into the answer to "does it have this component".

### Patch Changes

- Updated dependencies [170b94b]
  - @garage/contracts@0.2.0
  - @garage/screen-schema@0.2.0
  - @garage/renderer@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies
  - @garage/screen-schema@0.1.1
  - @garage/renderer@0.1.1

# @garage/registry

## 0.3.3

### Patch Changes

- Updated dependencies
  - @garage/screen-schema@0.3.0

## 0.3.2

### Patch Changes

- Closing a preview space works on DynamoDB too (it asked for an empty sort-key prefix, which DynamoDB refuses).

## 0.3.1

### Patch Changes

- The word `off` is not a preview space name: the web app uses `?preview=off` to leave a preview.

## 0.3.0

### Minor Changes

- Preview spaces: `previewBackend(base, space)` is the same storage under a `PREVIEW#<space>#` prefix, every item expiring after seven days (DynamoDB time to live on `expiresAt`, and never read once expired); `dropPreview` removes a whole space at once. `PREVIEW_SPACE` is the name rule.

## 0.2.1

### Patch Changes

- @garage/screen-schema@0.2.2

## 0.2.0

### Minor Changes

- `release()` makes a screen live in an environment and records where it came from (`provenance`, or `promotedFrom` for a promotion). The same content already live changes nothing, content an older version holds makes that version live again, and a hash that does not match the file is refused. A registry made with `{ env: 'prod' }` takes releases, promotions and rollbacks only: no create, save or seed.

## 0.1.3

### Patch Changes

- @garage/screen-schema@0.2.1

## 0.1.2

### Patch Changes

- Updated dependencies [170b94b]
  - @garage/screen-schema@0.2.0

## 0.1.1

### Patch Changes

- Updated dependencies
  - @garage/screen-schema@0.1.1

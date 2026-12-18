# create-garage-domain

## 0.2.1

### Patch Changes

- A new domain repo says what each kind of person may do in its area in deploy/permissions.json; the stack passes it on to the identity stand-in.

## 0.2.0

### Minor Changes

- New: `npm create garage-domain <name> [--spring]` makes a domain repo (Node subgraph, or a Java service that is itself the subgraph) that the stack finds and runs with no change anywhere else.

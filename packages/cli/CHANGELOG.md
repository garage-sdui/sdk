# @garage/cli

## 0.2.1

### Patch Changes

- `garage-team-components` finds the team packages in a folder above the app, as in a workspace.

## 0.2.0

### Minor Changes

- `garage publish` and `garage check --remote` send the schema to the subgraph registry (GARAGE_GRAPH_URL), and check it before publishing. New command `garage-team-components` registers the components teams publish as @garage-teams/\* packages.

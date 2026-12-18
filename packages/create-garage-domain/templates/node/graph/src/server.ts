import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'graphql';
import { callBackend, requirePermission, startSubgraph, type BaseContext } from '@garage/subgraph-kit';

const service = process.env.__NAME___SERVICE_URL ?? 'http://__name__-service:__SERVICE_PORT__';
const secret = process.env.INTERNAL_SECRET ?? 'local-internal-secret';
const typeDefs = parse(readFileSync(join(process.cwd(), 'graph', 'schema.graphql'), 'utf8'));

await startSubgraph<BaseContext>({
  name: '__name__-graph',
  // The token the gateway makes for this subgraph; the name it is registered under.
  audience: 'garage:__name__',
  port: Number(process.env.PORT ?? __GRAPH_PORT__),
  typeDefs,
  ready: async () => (await fetch(`${service}/health`)).ok,
  resolvers: {
    Query: {
      items: async (_: unknown, a: { first: number; after?: string }, ctx: BaseContext) => {
        requirePermission(ctx, '__name__:read');
        const out = await callBackend<{ rows: unknown[]; next: string | null }>(`${service}/items?first=${Math.min(a.first, 50)}&after=${a.after ?? 0}`, { tenant: ctx.principal.tenant, trace: ctx.traceparent, headers: { 'x-garage-internal': secret } });
        if (!out.ok) throw new Error(out.message);
        return out.data;
      },
    },
  },
});

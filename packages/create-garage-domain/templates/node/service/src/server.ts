import { tracingMiddleware } from '@garage/subgraph-kit';
import express from 'express';

const port = Number(process.env.PORT ?? __SERVICE_PORT__);
const secret = process.env.INTERNAL_SECRET ?? 'local-internal-secret';
// Made-up data, apart by business. Replace it with your real service.
const items = [{ id: '1', tenant: 'northside', name: 'First item' }, { id: '2', tenant: 'northside', name: 'Second item' }, { id: '3', tenant: 'harbor', name: 'Harbor item' }];

export const app = express();
// A span for each call and the trace id in the log line, so this service's part of a trace can be found.
app.use(tracingMiddleware('__name__-service', { log: true }));
app.get('/health', (_req, res) => void res.json({ ok: true }));
app.use((req, res, next) => (req.header('x-garage-internal') === secret && req.header('x-garage-tenant') ? next() : void res.status(401).json({ message: 'Not allowed.' })));
app.get('/items', (req, res) => {
  const mine = items.filter((i) => i.tenant === req.header('x-garage-tenant'));
  const start = Number(req.query.after ?? 0);
  const rows = mine.slice(start, start + Number(req.query.first ?? 20));
  res.json({ rows, next: start + rows.length < mine.length ? String(start + rows.length) : null });
});
if (process.env.NODE_ENV !== 'test') app.listen(port, '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', service: '__name__-service', message: 'listening', port })));

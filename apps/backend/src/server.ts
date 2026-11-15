import { serve } from '@hono/node-server';
import { configuredApp } from './config.js';
serve({ fetch: configuredApp().fetch, port: Number(process.env.PORT ?? 8787), hostname: '0.0.0.0' });
console.info('ionie API listening on port', process.env.PORT ?? 8787);

import { getRequestListener } from '@hono/node-server';
import { configuredApp } from './config.js';
export default getRequestListener(configuredApp().fetch, { overrideGlobalObjects: false });

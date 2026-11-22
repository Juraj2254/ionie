// Server-only adapter; the generated backend bundle stays outside the Expo export (ADR 0006).
// Disable Vercel's built-in body parser so @hono/node-server receives the raw request stream
// (otherwise POST requests hang waiting on an already-consumed stream).
const handler = require('../.server/api.cjs').default;
module.exports = handler;
module.exports.config = {
  api: {
    bodyParser: false,
  },
};

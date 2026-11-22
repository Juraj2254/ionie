// Server-only adapter; the generated backend bundle stays outside the Expo export (ADR 0006).
module.exports = require('../.server/api.cjs').default;

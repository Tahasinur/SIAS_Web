// Vercel entry point. vercel.json sends every /api/* request here and Hono does the routing.
import app from '../server/app.js';

const handler = (request) => app.fetch(request);

export { handler as GET, handler as POST, handler as PUT, handler as DELETE };

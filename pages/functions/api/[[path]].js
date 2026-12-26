// Passes every /api/* request to the API Worker, which runs in Singapore next to the database.
export const onRequest = ({ request, env }) => env.API.fetch(request);

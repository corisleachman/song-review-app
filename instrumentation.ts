// Runs once when a server instance starts. Sets up the owner's hourly
// server-error alert email (Production only; see lib/serverErrorAlert.ts).

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { installServerErrorAlerts } = await import('./lib/serverErrorAlert');
  installServerErrorAlerts();
}

// Uncaught errors in pages, route handlers and server actions.
export async function onRequestError(
  _error: unknown,
  _request: unknown,
  context: { routePath?: string; routeType?: string },
) {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { sendServerErrorAlert } = await import('./lib/serverErrorAlert');
  await sendServerErrorAlert(`Uncaught ${context.routeType ?? 'request'} error in ${context.routePath ?? 'unknown route'}`);
}

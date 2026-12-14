/**
 * Liveness check for the host, load balancer or uptime monitor: 200 while this process can answer.
 * Deliberately says nothing about configuration, versions or dependencies (no mail check: that would
 * call the provider and reveal the setup). Use `npm run preflight` for the configuration.
 */
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

export function GET() {
  return Response.json({ status: "ok" }, { headers });
}

export function HEAD() {
  return new Response(null, { headers });
}

const MAX_LENGTH = 4000;

/** Browsers send broken rules of the Content-Security-Policy here. */
export async function POST(request: Request) {
  const report = await request.text();
  console.warn("CSP report", report.slice(0, MAX_LENGTH));
  return new Response(null, { status: 204 });
}

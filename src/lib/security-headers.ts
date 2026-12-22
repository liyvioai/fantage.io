type Options = {
  posthogHost?: string | undefined;
  tagManager?: string | undefined;
  /** React and Turbopack use `eval` in development, never in a build. */
  isDev?: boolean;
};

/**
 * Exactly the origins this site can use. Scripts may be inline because Next.js
 * puts its data in inline scripts, and a static page cannot have a nonce.
 */
function contentSecurityPolicy({ posthogHost, tagManager, isDev }: Options) {
  const CAL = "https://app.cal.com https://cal.com";
  const GTM = tagManager ? "https://www.googletagmanager.com" : "";
  const GOOGLE = tagManager ? "https://*.google-analytics.com" : "";
  const rules = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      isDev ? "'unsafe-eval'" : "",
      CAL,
      GTM,
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", GTM, GOOGLE],
    "font-src": ["'self'"],
    "connect-src": ["'self'", posthogHost ?? "", CAL, GTM, GOOGLE],
    "frame-src": [CAL, GTM],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "report-uri": ["/api/csp-report"],
  };
  return Object.entries(rules)
    .map(([name, sources]) => [name, ...sources.filter(Boolean)].join(" "))
    .join("; ");
}

export const securityHeaders = (options: Options) => [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Only reports for now. Enforce it once /api/csp-report stays quiet.
  {
    key: "Content-Security-Policy-Report-Only",
    value: contentSecurityPolicy(options),
  },
];

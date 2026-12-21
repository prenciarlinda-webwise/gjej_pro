import { NextResponse, type NextRequest } from "next/server";
import { COUNTRIES } from "@/lib/countries";
import { ALBANIAN_CITIES } from "@/lib/server-api";

/**
 * Allowlist gate: any URL that is not a real Gjej Pro page answers 410 Gone.
 *
 * Google indexed other sites' content under this domain (an old WordPress
 * install and a misrouted client deployment), so every unknown path is
 * treated as foreign and told to drop out of the index. 410 is dropped
 * faster than 404. When adding a new route, add it here too.
 */

// Indexable pages (mirrors STATIC_PATHS in app/sitemap.ts) plus the
// functional pages and metadata files that are deliberately not in the sitemap.
const EXACT_PATHS = new Set([
  "",
  "/profesionistet",
  "/kategorite",
  "/qytete",
  "/si-funksionon",
  "/per-profesionistet",
  "/rreth-nesh",
  "/pyetjet-e-shpeshta",
  "/blog",
  "/hyr",
  "/regjistrohu",
  "/harrova-fjalekalimin",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/blog/rss.xml",
  "/icon.png",
  "/favicon.ico",
  // public/ assets
  "/gjej-pro-logo.png",
  "/gjej-pro-logo-light.png",
  "/file.svg",
  "/globe.svg",
  "/next.svg",
  "/vercel.svg",
  "/window.svg",
  ...ALBANIAN_CITIES.map((c) => `/qytete/${c.slug}`),
  ...Object.values(COUNTRIES).flatMap((country) => [
    country.pathPrefix,
    `${country.pathPrefix}/qytete`,
    ...country.cities.map((c) => `${country.pathPrefix}/qytete/${c.slug}`),
  ]),
]);

// App areas behind login or reached from emailed links.
const PREFIX_PATHS = ["/dashboard", "/rivendos-fjalekalimin/", "/verifiko-emailin/"];

// Pages whose slugs come from the backend: categories (/elektricist,
// /uk/elektricist), professional profiles and blog posts. They can only exist
// when the frontend is built against a live API, so without one they are gone
// too. With an API configured they pass through and the page itself 404s
// unknown slugs.
const BACKEND_CONFIGURED = Boolean(
  process.env.INTERNAL_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL,
);
const BACKEND_ROUTES = [
  /^\/[a-z0-9-]+$/,
  /^\/(uk|us)\/[a-z0-9-]+$/,
  /^\/profesionist\/[a-z0-9-]+$/,
  /^\/blog\/[a-z0-9-]+$/,
];

// Known foreign URL shapes, refused even when the backend routes are open.
const FOREIGN = /dumpster|jacksonville|^\/(product|employer|freelancer|projects|shop-2|punonjes)(\/|$)/;

function isAllowed(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "").toLowerCase();
  if (EXACT_PATHS.has(path)) return true;
  if (PREFIX_PATHS.some((p) => path === p || path.startsWith(p.endsWith("/") ? p : `${p}/`))) {
    return true;
  }
  if (FOREIGN.test(path)) return false;
  return BACKEND_CONFIGURED && BACKEND_ROUTES.some((re) => re.test(path));
}

// Query parameters only the old WordPress install used (e.g. /?page_id=711).
const WORDPRESS_PARAMS = ["page_id", "p", "post_type", "cat"];

export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const wordpressUrl = WORDPRESS_PARAMS.some((name) => searchParams.has(name));
  if (!wordpressUrl && isAllowed(pathname)) return NextResponse.next();
  return new NextResponse("410 Gone", {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  matcher: ["/((?!_next/).*)"],
};

import { NextResponse, type NextRequest } from "next/server";

/**
 * Answers 410 Gone for URLs that Google indexed on this domain while it was
 * briefly serving another site's (dumpster-rental) content. None of them were
 * ever Gjej Pro pages; 410 gets them dropped from the index faster than 404.
 */
const GONE_PATHS = new Set([
  "/20-yard-dumpster-rental",
  "/dumpster-size-guide",
  "/residential-dumpster-rental",
  "/junk-removal-jacksonville",
  "/services",
  "/locations",
  "/privacy-policy",
  // /blog is real Gjej Pro content, so foreign posts are listed one by one.
  "/blog/commercial-dumpster-rental-business-waste-guide",
  "/blog/roofing-project-waste-management",
  "/blog/what-fits-in-10-yard-dumpster",
  "/blog/what-fits-in-15-yard-dumpster",
  "/blog/estate-cleanout-guide-jacksonville",
  "/blog/demolition-debris-planning-disposal-guide",
  "/blog/what-can-and-cannot-go-in-a-dumpster-rules",
  "/blog/dumpster-rental-for-homeowners-first-time-guide",
  "/blog/construction-demolition-recycling-insights",
  "/blog/yard-waste-disposal-guide-what-goes-where",
  "/blog/how-to-choose-right-dumpster-size",
  "/blog/dumpster-pricing-models-explained",
  "/blog/kitchen-renovation-debris-disposal-guide",
  "/blog/dumpster-rental-cost-fernandina-beach-fl",
]);

function isGone(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "").toLowerCase();
  // Covers /dumpster-rental, /dumpster-rental-<city>-fl and /dumpster-rental/<page>.
  return path.startsWith("/dumpster-rental") || GONE_PATHS.has(path);
}

export default function proxy(request: NextRequest) {
  if (isGone(request.nextUrl.pathname)) {
    return new NextResponse("410 Gone", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex",
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/).*)"],
};

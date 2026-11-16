import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LANG_COOKIE } from "@/lib/i18n/config";
import { routeFor } from "@/lib/i18n/routing";

// Runs before every page address: it decides the language (see lib/i18n/routing.ts)
export function proxy(request: NextRequest) {
  const route = routeFor({
    pathname: request.nextUrl.pathname,
    method: request.method,
    cookie: request.cookies.get(LANG_COOKIE)?.value,
  });
  if (route.action === "next") return NextResponse.next();

  // The query string and the hash stay: only the path changes
  const url = request.nextUrl.clone();
  url.pathname = route.pathname;

  if (route.action === "rewrite") return NextResponse.rewrite(url);
  return NextResponse.redirect(url, route.permanent ? 308 : 307);
}

// Not the files of Next (/_next/...) and not a file with an extension (images, robots.txt, sitemap.xml...)
export const config = {
  matcher: ["/((?!_next/|.*\\..*).*)"],
};

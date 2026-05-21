import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Match everything except: api routes, Next.js internals, files with an
  // extension (e.g. favicon.ico, robots.txt, images), /join/* and /user/*
  // which are served as Universal Link targets and must resolve at their
  // literal paths (not under a locale prefix).
  matcher: ["/((?!api|_next|_vercel|join|user|.*\\..*).*)"],
};

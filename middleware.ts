// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

const protectedRoutes = ["/categories"]; // Put sub-routes here
const publicRoutes = ["/login", "/signup"];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Fix: Check for exact match on the root "/", or if it starts with other protected prefixes
  const isProtectedRoute = path === "/" || protectedRoutes.some(route => path.startsWith(route));
  const isPublicRoute = publicRoutes.some(route => path.startsWith(route));

  const cookie = req.cookies.get("session")?.value;
  const session = cookie ? await decrypt(cookie) : null;

  // Redirect to login if unauthenticated
  if (isProtectedRoute && !session?.userId) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // Redirect to dashboard (root) if logged-in user tries to visit public pages
  if (isPublicRoute && session?.userId) {
    return NextResponse.redirect(new URL("/", req.nextUrl)); // Fixed redirection target to root
  }

  return NextResponse.next();
}

export const config = {
  // Ensure middleware runs on the root path and all page routes
  matcher: ["/((?!api|_next/static|_next/image|assets|favicon.ico).*)"],
};
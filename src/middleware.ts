import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value; // JWT token from setAuthCookie
  const url = req.nextUrl.clone();
  // Paths that should be inaccessible to logged-in users
  const authPages = ["/login", "/signup", "/emailverifiction"]; // corrected

  // If user is logged in and tries to access auth pages, redirect to dashboard
  if (token && authPages.includes(url.pathname)) {
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // If user is NOT logged in and tries to access protected pages
  const protectedPages = ["/dashboard"]; // Add more if needed
  if (!token && protectedPages.includes(url.pathname)) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Otherwise, allow access
  return NextResponse.next();
}

// Apply middleware to these paths

export const config = {
  matcher: ["/login", "/signup", "/emailverifiction", "/dashboard"],
};

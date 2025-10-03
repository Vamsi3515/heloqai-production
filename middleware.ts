// import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'


// const isProtectedRoute = createRouteMatcher(['/dashboard(.*)','/admin/manage-admin/auth/(.*)'])

// export default clerkMiddleware(async (auth, req) => {
//   if (isProtectedRoute(req)) await auth.protect()
// })

// export const config = {
//   matcher: [
//     // Skip Next.js internals and all static files, unless found in search params
//     '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//     // Always run for API routes
//     '/(api|trpc)(.*)',
//   ],
// }

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/org-admin(.*)", // Path for Org Admins
  "/org/(.*)",      // Path for Org Users (students)
  "/super-admin(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // Protect all routes defined in isProtectedRoute
  if (isProtectedRoute(req)) {
    const { userId, sessionClaims } = await auth();

    // If the user isn't signed in, redirect them to the sign-in page.
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }

    const metadata = sessionClaims?.metadata as any;
    const role = metadata?.role;
    const orgId = metadata?.organisationId;
    const url = req.nextUrl.clone();

    // --- 1. Super Admin Routing ---
    if (role === 'super_admin') {
      if (!url.pathname.startsWith('/super-admin')) {
        return NextResponse.redirect(new URL('/super-admin/dashboard', req.url));
      }
    }
    
    // --- 2. Org Admin Routing ---
    else if (role === 'org_admin') {
      if (!url.pathname.startsWith('/org-admin')) {
        return NextResponse.redirect(new URL('/org-admin/dashboard', req.url));
      }
    }

    // --- 3. Org User (Student) Routing ---
    else if (role === 'student' && orgId) {
       const orgDashboardBasePath = `/org/${orgId}/dashboard`;
       if (!url.pathname.startsWith(orgDashboardBasePath)) {
         return NextResponse.redirect(new URL(orgDashboardBasePath, req.url));
       }
    }
    
    // --- 4. Individual User Routing (not in an org) ---
    else {
      if (!url.pathname.startsWith('/dashboard')) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  }

  // Allow the request to proceed if it's not a protected route or if all checks pass
  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals, static files, and favicon.
    "/((?!.+\\.[\\w]+$|_next).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
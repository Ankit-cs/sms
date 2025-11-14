import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: [
    "/",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/api/webhook(.*)",
    "/login(.*)"  // Add this to handle old login routes
  ],
  ignoredRoutes: [
    "/api/webhook(.*)",
    "/_next(.*)",
    "/static(.*)",
  ]
});

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/(api|trpc)(.*)",
  ],
};

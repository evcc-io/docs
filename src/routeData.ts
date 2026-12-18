import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

// The blog is no reference material: its pages have neither the left navigation nor the
// "Copy page" dropdown. The markdown twin at <post-url>.md stays available.
export const onRequest = defineRouteMiddleware(async (context, next) => {
  // the blog plugin rebuilds the route data in its own middleware, so run after it
  await next();
  if (!/^\/[^/]+\/blog(\/|$)/.test(context.url.pathname)) return;
  const route = context.locals.starlightRoute;
  route.hasSidebar = false;
  (route.entry.data as Record<string, unknown>).llmActions = false;
});

import type { MiddlewareHandler } from "astro";
import { getTextDirection } from "$paraglide/runtime.js";

type ParaglideHandler = (input: { request: Request; locale: string }) => Response | Promise<Response>;

export type ParaglideMiddleware = (request: Request, handler: ParaglideHandler) => Response | Promise<Response>;

export type I18nMiddlewareOptions = {
  paraglide: ParaglideMiddleware;
  skip?: (pathname: string) => boolean;
};

export function createI18nMiddleware({ paraglide, skip }: I18nMiddlewareOptions): MiddlewareHandler {
  return (context, next) => {
    if (skip?.(context.url.pathname) || "locale" in context.locals) return next();
    const incoming = context.isPrerendered ? new Request(context.url) : context.request;
    return paraglide(incoming, ({ request, locale }) => {
      Object.assign(context.locals, {
        locale,
        dir: getTextDirection(locale),
        originalPathname: context.url.pathname,
        originalPath: `${context.url.pathname}${context.url.search}`,
      });
      const route = new URL(request.url);
      if (route.pathname !== context.url.pathname) return context.rewrite(route);
      context.request = request;
      return next();
    });
  };
}

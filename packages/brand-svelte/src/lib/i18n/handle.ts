import { getTextDirection } from "$paraglide/runtime.js";

type ParaglideHandler = (input: { request: Request; locale: string }) => Response | Promise<Response>;

export type ParaglideMiddleware = (request: Request, handler: ParaglideHandler) => Response | Promise<Response>;

export type I18nHandleOptions = {
  paraglide: ParaglideMiddleware;
  skip?: (pathname: string) => boolean;
};

type HandleEvent = { url: URL; request: Request };

type ResolveOptions = {
  transformPageChunk?: (input: { html: string; done: boolean }) => string | undefined;
};

export function createI18nHandle({ paraglide, skip }: I18nHandleOptions) {
  return <E extends HandleEvent>({
    event,
    resolve,
  }: {
    event: E;
    resolve: (event: E, options?: ResolveOptions) => Response | Promise<Response>;
  }): Response | Promise<Response> => {
    if (skip?.(event.url.pathname)) return resolve(event);
    return paraglide(event.request, ({ request, locale }) => {
      event.request = request;
      return resolve(event, {
        transformPageChunk: ({ html }) => html.replace("%lang%", locale).replace("%dir%", getTextDirection(locale)),
      });
    });
  };
}

import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { findRedirect } from "./lib/redirects";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

/**
 * Permanente (301) normalisatie van paginapaden: kleine letters en een slash
 * aan het eind. Zonder dit gaf de router een 307 voor `/seo-venlo` en een 200
 * voor `/SEO-Venlo/`: een tijdelijke redirect geeft geen linkwaarde door en
 * hoofdlettervarianten zijn duplicaten. Bestanden (met extensie), /api/ en
 * interne paden (/_...) blijven ongemoeid.
 */
function canonicalPath(request: Request, url: URL): string | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const path = url.pathname;
  // "//host/pad" in een Location-header wijst naar een andere site: nooit doen.
  // "/.well-known/" is nodig voor onder meer certificaatcontrole.
  if (path === "/" || path.startsWith("//") || path.startsWith("/.")) return null;
  if (path.startsWith("/api/") || path.startsWith("/_")) return null;
  const last = path.slice(path.lastIndexOf("/") + 1);
  if (last.includes(".")) return null;
  let target = path.toLowerCase();
  if (!target.endsWith("/")) target += "/";
  if (target === path) return null;
  return `${target}${url.search}`;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      const redirectTo = findRedirect(url) ?? canonicalPath(request, url);
      if (redirectTo) {
        return new Response(null, { status: 301, headers: { location: redirectTo } });
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

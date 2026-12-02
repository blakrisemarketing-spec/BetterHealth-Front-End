// Build-time only: vite.config.js bundles this file for Node to render each
// page to HTML. It is never part of the site's own JavaScript.
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AppRoutes } from "./App.jsx";

export async function renderPage(pathname) {
  const errors = [];
  const { prelude } = await prerender(
    <HelmetProvider>
      <StaticRouter location={pathname}>
        <AppRoutes />
      </StaticRouter>
    </HelmetProvider>,
    {
      // Keep every page in one piece. React otherwise moves large sections to
      // the end of the document and puts them back with a script.
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError: (error) => errors.push(error),
    },
  );
  const html = await new Response(prelude).text();
  if (errors.length) throw errors[0];
  return html;
}

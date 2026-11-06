import { renderToString } from "react-dom/server";
import { MainSite } from "./App";
import { EXPERIENCES } from "./lib/experiences";

/** Build-time only: scripts/postbuild.mjs calls this and injects the result into dist/public/index.html. */
export function renderHome(): string {
  return renderToString(<MainSite />);
}

/** Copy the structured data is generated from, so JSON-LD can never drift from what the page says. */
export { EXPERIENCES };

// Server entry for scripts/prerender.mjs: renders one page to HTML with the same App the browser runs.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export function render(url, page) {
  return renderToString(<App url={url} page={page} />);
}

export { angka, titleCase } from "./utils/formasi";

import React from "react";
import ReactDOM from "react-dom/client";
import "./css/main.css";
import "./styles/neobrutalism.css";
import App from "./App";

// Prerendered pages carry their data in #page-data so the browser renders exactly what the HTML already shows.
let page = null;
try {
  const el = document.getElementById("page-data");
  page = el ? JSON.parse(el.textContent) : null;
} catch {
  page = null;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App page={page} />
  </React.StrictMode>
);

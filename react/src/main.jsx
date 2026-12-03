// =====================================================================
// main.jsx – az alkalmazás belépési pontja: ez indítja el a Reactet.
// =====================================================================
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// A Bootstrap stíluslapja. FONTOS: az index.css előtt kell importálni,
// hogy az index.css-ben lévő színbeállítások felülírhassák a Bootstrap alapértékeit.
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

import App from "./App.jsx";

// Az index.html-ben lévő <div id="root"> elembe rajzolja ki az App komponenst.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

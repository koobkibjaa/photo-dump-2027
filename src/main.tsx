import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/600.css";
import "@fontsource/londrina-solid/latin-400.css";
import "@fontsource/londrina-solid/latin-900.css";
import "@fontsource/nanum-pen-script/latin-400.css";
import "@fontsource/mali/400.css";
import "@fontsource/sriracha/400.css";
import "@fontsource/charm/400.css";
import "@fontsource/itim/400.css";
import "./index.css";
import App from "./App";
import { installFabrics } from "./lib/texture";

installFabrics();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/600.css";
import "@fontsource/caprasimo/400.css";
import "@fontsource/mali/400.css";
import "@fontsource/mali/600.css";
import "@fontsource/sriracha/400.css";
import "@fontsource/charm/400.css";
import "@fontsource/itim/400.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { Provider } from "jotai";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const theme = localStorage.getItem("cerumist-theme");
if (theme === "dark" || theme === "light") {
  document.documentElement.setAttribute("data-theme", theme);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider>
      <App />
    </Provider>
  </StrictMode>
);

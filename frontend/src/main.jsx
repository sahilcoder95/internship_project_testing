import { createRoot } from "react-dom/client";
import App from "./app/App.jsx";
import "./styles/index.css";

import { MockBackendProvider } from "@/app/context/MockBackendContext";

createRoot(document.getElementById("root")).render(
  <MockBackendProvider>
    <App />
  </MockBackendProvider>
);

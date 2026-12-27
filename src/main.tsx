import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import App from "./App";
import "./styles.css";

const convexUrl = import.meta.env.VITE_CONVEX_URL as string | undefined;

if (!convexUrl) {
  // The app still renders a helpful message instead of a blank screen.
  createRoot(document.getElementById("root")!).render(
    <div style={{ padding: 40, fontFamily: "system-ui" }}>
      <h1>Teach Once</h1>
      <p>
        Set <code>VITE_CONVEX_URL</code> in <code>.env.local</code> to connect
        the Convex backend.
      </p>
    </div>,
  );
} else {
  const convex = new ConvexReactClient(convexUrl);
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ConvexProvider client={convex}>
        <App />
      </ConvexProvider>
    </StrictMode>,
  );
}

import { MotionConfig } from "motion/react";

import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles/index.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Learn Life mount point #root was not found.");
}

createRoot(container).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>,
);

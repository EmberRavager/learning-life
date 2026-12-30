import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  base: "/learning-life/",
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/src/data/") && id.endsWith(".json")) return "curriculum";
          if (
            id.includes("/node_modules/") &&
            /\/(react|react-dom|scheduler)\//.test(id) &&
            !id.includes("@number-flow")
          )
            return "react-core";
        },
      },
      input: {
        home: root + "index.html",
        lab: root + "lab.html",
        graph: root + "physical-ai.html",
        study: root + "cs107.html",
        blog: root + "blog.html",
        rag: root + "rag.html",
      },
    },
  },
});

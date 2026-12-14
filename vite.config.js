import base44 from "@base44/vite-plugin";
import netlify from "@netlify/vite-plugin-tanstack-start";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    base44({
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true,
    }),
    tanstackStart({ srcDirectory: "src" }),
    netlify(),
    react(),
  ],
  resolve: {
    alias: {
      "cloudflare:workers": "data:text/javascript,export default {};",
    },
  },
});

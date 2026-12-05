import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: ["index.html", "story.html", "interviews.html", "essentials.html", "book-club.html", "events.html"],
    },
  },
});

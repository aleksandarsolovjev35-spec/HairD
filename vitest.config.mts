import { defineConfig } from "vitest/config";
import "dotenv/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Тесты работают с настоящей базой, поэтому запускаем файлы по очереди.
    fileParallelism: false,
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});

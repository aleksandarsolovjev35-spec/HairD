import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Сборка для Docker: в .next/standalone попадает только нужное для запуска.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Разрешаем открывать dev-сервер через превью-домен песочницы (*.e2b.app).
  allowedDevOrigins: ["*.e2b.app"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

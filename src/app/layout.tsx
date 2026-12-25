import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Журнал мастера",
  description: "Записи клиентов для мастера-парикмахера",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body>
        <header className="header">
          <Link href="/" className="brand">Журнал мастера</Link>
          <nav className="nav" aria-label="Разделы">
            <Link href="/">Журнал</Link>
            <Link href="/services">Услуги</Link>
            <Link href="/settings">Настройки</Link>
          </nav>
        </header>
        <main className="main">{children}</main>
        {process.env.NODE_ENV === "production" && (
          <script
            dangerouslySetInnerHTML={{
              __html: "if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')",
            }}
          />
        )}
      </body>
    </html>
  );
}

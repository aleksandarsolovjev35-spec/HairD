import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = { title: "Журнал мастера" };

export default function RootLayout({ children }: { children: ReactNode }) {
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
      </body>
    </html>
  );
}

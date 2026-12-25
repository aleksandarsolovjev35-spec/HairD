import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { ServiceWorkerRegistrar } from "@/components/service-worker-registrar";

export const metadata: Metadata = {
  title: { default: "Журнал мастера", template: "%s · Журнал мастера" },
  description: "Удобный журнал записи клиентов для мастера-парикмахера",
  applicationName: "Журнал мастера",
  appleWebApp: { capable: true, title: "Журнал мастера", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

const navItems = [
  { href: "/", label: "Журнал" },
  { href: "/services", label: "Услуги" },
  { href: "/settings", label: "Настройки" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="h-full">
      <body className="min-h-full">
        <ServiceWorkerRegistrar />
        <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col">
          <header className="border-b border-stone-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <Link href="/" className="text-lg font-semibold text-teal-800">
                Журнал мастера
              </Link>
              <nav aria-label="Разделы" className="flex items-center gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          <main className="flex-1 px-4 py-5">{children}</main>
        </div>
      </body>
    </html>
  );
}

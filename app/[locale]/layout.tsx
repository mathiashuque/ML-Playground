import type { Metadata } from "next";
import "../globals.css";

import ThemeProvider from "@/components/ThemeProvider";
import Navbar from "@/components/navbar/navbar";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Algorithm Visualizer",
  description: "Understand algorithms by watching them run.",
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            {/* Full-width page wrapper */}
            <div className="min-h-screen flex flex-col">
              {/* Centered content wrapper */}
              <div className="mx-auto w-full max-w-7xl px-3 py-5 flex-1">
                <Navbar />
                {children}
              </div>

              {/* Full-width footer */}
              <Footer />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
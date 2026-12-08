import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { getSeo, getSettings, getSiteUrl } from "@/lib/data";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const [seo, settings] = await Promise.all([getSeo(), getSettings()]);
  const siteUrl = getSiteUrl(seo);
  const title = seo.meta_title || settings.business_name;
  const description = seo.meta_description || settings.slogan || "";
  const ogImage = seo.og_image_url || settings.about_image_url || undefined;

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${settings.business_name}` },
    description,
    keywords: seo.keywords?.split(",").map((k) => k.trim()).filter(Boolean),
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "es_PE",
      url: siteUrl,
      siteName: settings.business_name,
      title: seo.og_title || title,
      description: seo.og_description || description,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.og_title || title,
      description: seo.og_description || description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: seo.allow_indexing ? { index: true, follow: true } : { index: false, follow: false },
    verification: seo.google_site_verification ? { google: seo.google_site_verification } : undefined,
    icons: settings.logo_url ? { icon: settings.logo_url } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121318" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}

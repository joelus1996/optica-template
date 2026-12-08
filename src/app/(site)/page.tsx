import { About } from "@/components/site/about";
import { Catalog } from "@/components/site/catalog";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { Gallery } from "@/components/site/gallery";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Promotions } from "@/components/site/promotions";
import { Services } from "@/components/site/services";
import { Testimonials } from "@/components/site/testimonials";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { getSeo, getSiteContent, getSiteUrl } from "@/lib/data";
import { todayISO } from "@/lib/utils";

export default async function HomePage() {
  const [content, seo] = await Promise.all([getSiteContent(), getSeo()]);
  const { settings } = content;
  const siteUrl = getSiteUrl(seo);
  const avgRating = content.testimonials.length
    ? content.testimonials.reduce((a, t) => a + t.rating, 0) / content.testimonials.length
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: settings.business_name,
    description: seo.meta_description,
    url: siteUrl,
    telephone: settings.phone,
    email: settings.email,
    image: seo.og_image_url || settings.about_image_url || undefined,
    logo: settings.logo_url || undefined,
    address: settings.address ? { "@type": "PostalAddress", streetAddress: settings.address } : undefined,
    openingHours: settings.schedule || undefined,
    sameAs: [settings.facebook_url, settings.instagram_url, settings.tiktok_url].filter(Boolean),
    aggregateRating: avgRating
      ? { "@type": "AggregateRating", ratingValue: avgRating.toFixed(1), reviewCount: content.testimonials.length }
      : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header settings={settings} />
      <main>
        <Hero settings={settings} slides={content.slides} />
        <About settings={settings} team={content.team} />
        <Services services={content.services} />
        <Catalog products={content.products} whatsapp={settings.whatsapp_number} />
        <Promotions promotions={content.promotions} whatsapp={settings.whatsapp_number} buildDate={todayISO()} />
        <Gallery images={content.gallery} />
        <Testimonials testimonials={content.testimonials} settings={settings} />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} />
      <WhatsAppFloat number={settings.whatsapp_number} message={settings.whatsapp_message} />
    </>
  );
}

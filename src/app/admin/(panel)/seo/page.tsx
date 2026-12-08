import { PageTitle } from "@/components/admin/admin-shell";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdminPage } from "@/lib/admin-auth";
import { getSeo } from "@/lib/data";

export default async function SeoPage() {
  await requireAdminPage();
  const seo = await getSeo();
  return (
    <>
      <PageTitle title="SEO" description="Meta etiquetas, Open Graph, robots.txt y sitemap." />
      <SettingsForm kind="seo" initial={seo} />
    </>
  );
}

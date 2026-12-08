import { PageTitle } from "@/components/admin/admin-shell";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdminPage } from "@/lib/admin-auth";
import { getSettings } from "@/lib/data";

export default async function ConfiguracionPage() {
  await requireAdminPage();
  const settings = await getSettings();
  return (
    <>
      <PageTitle title="Textos y datos" description="Logo, contacto, WhatsApp, mapa y textos de la web." />
      <SettingsForm kind="settings" initial={settings} />
    </>
  );
}

import { PageTitle } from "@/components/admin/admin-shell";
import { MediaLibrary } from "@/components/admin/media-library";
import { listUploads } from "@/app/admin/actions";
import { requireAdminPage } from "@/lib/admin-auth";

export default async function MultimediaPage() {
  await requireAdminPage();
  const result = await listUploads();
  return (
    <>
      <PageTitle title="Multimedia" description="Todas las imágenes guardadas en /public/uploads." />
      <MediaLibrary items={result.ok ? result.data : []} />
    </>
  );
}

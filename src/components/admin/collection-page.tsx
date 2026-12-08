import { PageTitle } from "@/components/admin/admin-shell";
import { CollectionManager } from "@/components/admin/managers";
import type { Row } from "@/components/admin/crud-manager";
import { requireAdminPage } from "@/lib/admin-auth";
import { readJson } from "@/lib/store";
import type { CollectionName } from "@/lib/schemas";

export async function CollectionPage({ collection, title, description }: { collection: CollectionName; title: string; description: string }) {
  await requireAdminPage();
  const rows = await readJson<Row[]>(collection, []);
  return (
    <>
      <PageTitle title={title} description={description} />
      <CollectionManager collection={collection} rows={Array.isArray(rows) ? rows : []} />
    </>
  );
}

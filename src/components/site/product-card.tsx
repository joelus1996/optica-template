import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { categoryLabel, cn, formatPrice, productWhatsappLink } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductCard({ product, whatsapp }: { product: Product; whatsapp: string | null }) {
  const soldOut = product.status === "agotado";
  const price = formatPrice(product.price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.image_url && (
          <SmartImage
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={cn("object-cover transition-transform duration-500 group-hover:scale-105", soldOut && "grayscale")}
          />
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={soldOut ? "destructive" : "success"} className="bg-background/90 backdrop-blur">
            {soldOut ? "Agotado" : "Disponible"}
          </Badge>
          {product.featured && <Badge className="bg-gold text-black">Destacado</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{categoryLabel(product.category)}</p>
        <h3 className="mt-1 font-semibold">{product.name}</h3>
        {product.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          {price ? <p className="text-lg font-semibold">{price}</p> : <span className="text-sm text-muted-foreground">Consultar precio</span>}
        </div>
        <Button asChild variant="whatsapp" size="sm" className="mt-3 w-full">
          <a href={productWhatsappLink(whatsapp, product.name)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" /> Solicitar información
          </a>
        </Button>
      </div>
    </article>
  );
}

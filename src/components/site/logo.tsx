import Link from "next/link";
import { Glasses } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types";

type Props = Pick<SiteSettings, "business_name" | "logo_url" | "logo_dark_url"> & { className?: string; href?: string };

export function Logo({ business_name, logo_url, logo_dark_url, className, href = "/" }: Props) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 font-semibold tracking-tight", className)} aria-label={business_name}>
      {logo_url ? (
        <>
          <SmartImage
            src={logo_url}
            alt={business_name}
            width={200}
            height={120}
            priority
            className={cn("h-12 w-auto object-contain", logo_dark_url && "dark:hidden")}
          />
          {logo_dark_url && (
            <SmartImage src={logo_dark_url} alt={business_name} width={200} height={120} className="hidden h-12 w-auto object-contain dark:block" />
          )}
        </>
      ) : (
        <>
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-md">
            <Glasses className="size-5" />
          </span>
          <span className="text-lg">{business_name}</span>
        </>
      )}
    </Link>
  );
}

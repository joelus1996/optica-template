import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { whatsappLink } from "@/lib/utils";

export function WhatsAppFloat({ number, message }: { number: string | null; message: string | null }) {
  if (!number) return null;
  return (
    <a
      href={whatsappLink(number, message ?? undefined)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatea con nosotros por WhatsApp"
      className="fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/40 transition-transform hover:scale-110"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
      <WhatsAppIcon className="relative size-7" />
    </a>
  );
}

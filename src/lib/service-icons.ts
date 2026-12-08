import {
  BadgeCheck,
  Baby,
  Contact,
  Eye,
  Glasses,
  HeartPulse,
  Microscope,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Íconos disponibles para los servicios (se guarda el nombre en la BD). */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  Eye,
  ScanEye,
  Glasses,
  Wrench,
  Microscope,
  Sun,
  Contact,
  Stethoscope,
  Sparkles,
  ShieldCheck,
  HeartPulse,
  Baby,
  Truck,
  BadgeCheck,
};

export function getServiceIcon(name: string | null | undefined): LucideIcon {
  return (name && SERVICE_ICONS[name]) || Eye;
}

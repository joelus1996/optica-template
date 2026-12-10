import { Eye, Target, Award, Users } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { SectionHeading } from "@/components/site/section-heading";
import type { SiteSettings, TeamMember } from "@/types";

export function About({ settings, team }: { settings: SiteSettings; team: TeamMember[] }) {
  return (
    <section id="nosotros" className="py-20 sm:py-28">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted shadow-2xl">
              {settings.about_image_url && (
                <SmartImage src={settings.about_image_url} alt={`Sobre ${settings.business_name}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              )}
            </div>
            <div className="glass absolute -right-4 -bottom-6 flex gap-6 rounded-2xl border p-5 shadow-xl sm:right-6">
              <Stat icon={Award} value={`${settings.years_experience ?? 0}+`} label="Años" />
              <Stat icon={Users} value={`${((settings.happy_clients ?? 0) / 1000).toFixed(0)}k+`} label="Pacientes" />
            </div>
          </div>

          <div>
            <SectionHeading align="left" eyebrow="Nosotros" title={settings.about_title ?? "Nuestra historia"} className="mb-6" />
            {settings.about_history && <p className="text-lg leading-relaxed whitespace-pre-line text-muted-foreground">{settings.about_history}</p>}
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {settings.about_mission && <ValueCard icon={Target} title="Misión" text={settings.about_mission} />}
              {settings.about_vision && <ValueCard icon={Eye} title="Visión" text={settings.about_vision} />}
            </div>
          </div>
        </div>

        {team.length > 0 && (
          <div className="mt-24">
            <SectionHeading eyebrow="Equipo profesional" title="Especialistas en tu salud visual" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((m) => (
                <article key={m.id} className="group overflow-hidden rounded-3xl border bg-card shadow-sm transition-shadow hover:shadow-xl">
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    {m.photo_url && (
                      <>
                        {/* Blurred backdrop fills the frame so the full (zoomed-out) photo can be shown on top */}
                        <SmartImage src={m.photo_url} alt="" aria-hidden fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="scale-110 object-cover opacity-60 blur-2xl" />
                        <SmartImage src={m.photo_url} alt={m.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain transition-transform duration-500 group-hover:scale-105" />
                      </>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold">{m.name}</h3>
                    {m.role && <p className="text-sm font-medium text-primary">{m.role}</p>}
                    {m.bio && <p className="mt-2 text-sm text-muted-foreground">{m.bio}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Award; value: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xl leading-none font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ValueCard({ icon: Icon, title, text }: { icon: typeof Eye; title: string; text: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <Icon className="mb-3 size-6 text-primary" />
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

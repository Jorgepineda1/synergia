import { FeatureCard } from "@/features/auth/feature-card";

export function LoginHero({ apiBaseUrl }: { apiBaseUrl: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-brand.primary/15 bg-gradient-to-br from-white via-white to-brand.sky/10 p-7 shadow-[0_30px_90px_-55px_rgba(86,162,164,0.6)]">
      <div className="absolute -right-12 top-8 h-40 w-40 rounded-full bg-brand.accent/15 blur-2xl" />
      <div className="absolute bottom-2 left-8 h-24 w-24 rounded-full bg-brand.primary/10 blur-xl" />

      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand.primary">
        Plataforma interna
      </p>
      <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
        Gestiona el onboarding con una base segura y lista para crecer.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-black/65 sm:text-base">
        Este frontend ya consume el backend de Sprint 1 con autenticacion Basic
        Auth, RBAC y administracion de usuarios/roles. El siguiente paso es
        montar el flujo de onboardings y solicitudes por area.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <FeatureCard
          title="Autenticacion"
          detail="Login y perfil con endpoints de Sprint 1."
        />
        <FeatureCard
          title="RBAC"
          detail="Vistas y acciones segun ROOT / RRHH_ADMIN."
        />
        <FeatureCard title="Configurable" detail={`Backend actual: ${apiBaseUrl}`} />
        <FeatureCard
          title="Base visual"
          detail="Tokens de marca, logo y tipografia integrados."
        />
      </div>
    </div>
  );
}

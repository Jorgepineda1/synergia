import type { RoleCatalogSection, RoleCatalogSectionMeta } from "@/features/admin/roles/types";

type RoleSectionSelectorProps = {
  sections: RoleCatalogSectionMeta[];
  activeSection: RoleCatalogSection;
  onChange: (section: RoleCatalogSection) => void;
  counts: Record<RoleCatalogSection, number>;
};

export function RoleSectionSelector({
  sections,
  activeSection,
  onChange,
  counts
}: RoleSectionSelectorProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sections.map((section) => {
        const isActive = activeSection === section.id;

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onChange(section.id)}
            className={`min-w-0 overflow-hidden rounded-[1.75rem] border p-4 text-left transition sm:p-5 ${
              isActive
                ? "border-brand-primary/25 bg-brand-primary text-white shadow-[0_18px_40px_-28px_rgba(20,68,108,0.95)]"
                : "border-white/80 bg-white/80 hover:border-brand-primary/20 hover:bg-brand-primary/5"
            }`}
          >
            <p
              className={`break-words text-xs font-semibold uppercase tracking-[0.24em] ${
                isActive ? "text-white" : "text-black"
              }`}
            >
              {section.label}
            </p>
            <p className={`mt-3 break-words text-sm ${isActive ? "text-white/85" : "text-black"}`}>
              {section.description}
            </p>
            <p className={`mt-4 text-3xl font-semibold ${isActive ? "text-white" : "text-black"}`}>
              {counts[section.id]}
            </p>
          </button>
        );
      })}
    </div>
  );
}

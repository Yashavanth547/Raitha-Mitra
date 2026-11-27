import { UI_STRINGS } from "../i18n";
import type { Locale } from "../types";

export type ActiveTab = "diagnose" | "library" | "organic" | "source";

interface TopBarProps {
  locale: Locale;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onToggleLocale: () => void;
}

export function TopBar({ locale, activeTab, onSelectTab, onToggleLocale }: TopBarProps) {
  const t = UI_STRINGS[locale];

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "diagnose", label: t.navDiagnose },
    { id: "library", label: t.navLibrary },
    { id: "organic", label: t.navOrganic },
    { id: "source", label: t.navSource },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#121914]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("diagnose")}
          className="whitespace-nowrap shrink-0 text-left text-lg font-bold tracking-tight text-[#eef4ef] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
        >
          {t.brand}
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 pb-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635] ${
                  isActive
                    ? "border-[#a3e635] text-[#eef4ef]"
                    : "border-transparent text-[#98a99c] hover:text-[#eef4ef]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (bilingual switch) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLocale}
            className="whitespace-nowrap shrink-0 rounded-lg border border-[#a3e635]/30 bg-[#1e2a22] px-4 py-2 text-xs font-semibold text-[#a3e635] transition-colors duration-150 hover:border-[#a3e635] hover:bg-[#25352b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
          >
            {t.switchLang}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-white/5 px-6 py-2.5"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`whitespace-nowrap shrink-0 border-b-2 pb-0.5 text-xs font-medium transition-colors ${
                isActive ? "border-[#a3e635] text-[#eef4ef]" : "border-transparent text-[#98a99c]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

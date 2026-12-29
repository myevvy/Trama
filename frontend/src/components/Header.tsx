import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import VLibrasLoader from "./VLibrasLoader";

export type FontScale = "normal" | "large" | "larger";

interface HeaderProps {
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  highContrast: boolean;
  onHighContrastChange: (enabled: boolean) => void;
  readingMode: boolean;
  onReadingModeChange: (enabled: boolean) => void;
  reducedMotion: boolean;
  onReducedMotionChange: (enabled: boolean) => void;
}

const links = [
  { id: "inicio", label: "Início" },
  { id: "buscar", label: "Buscar oficinas" },
  { id: "artesanato", label: "O que é artesanato" },
  { id: "quiz", label: "Fazer o quiz" },
];

export default function Header({
  fontScale,
  onFontScaleChange,
  highContrast,
  onHighContrastChange,
  readingMode,
  onReadingModeChange,
  reducedMotion,
  onReducedMotionChange,
}: HeaderProps) {
  const [activeSection, setActiveSection] = useState("inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const accessibilityButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio);
        if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: [0, 0.2, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!accessibilityOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccessibilityOpen(false);
        accessibilityButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [accessibilityOpen]);

  function closeMenu() {
    setMenuOpen(false);
    setAccessibilityOpen(false);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#inicio" onClick={closeMenu} aria-label="Trama, início">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" />
              <circle className="brand-stitch" cx="24" cy="24" r="14" />
              <path d="M16 19h16M24 19v14" />
            </svg>
          </span>
          <span>Trama</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav
          id="primary-navigation"
          className={`primary-navigation${menuOpen ? " is-open" : ""}`}
          aria-label="Navegação principal"
        >
          {links.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "is-active" : ""}
              aria-current={activeSection === id ? "location" : undefined}
              onClick={closeMenu}
            >
              {label}
            </a>
          ))}
          <button
            ref={accessibilityButtonRef}
            className="button button-outline accessibility-toggle"
            type="button"
            aria-expanded={accessibilityOpen}
            aria-controls="accessibility-panel"
            onClick={() => setAccessibilityOpen((open) => !open)}
          >
            Acessibilidade
          </button>
          <a className="button button-primary header-cta" href="#buscar" onClick={closeMenu}>
            Encontrar oficina
          </a>
          <div
            className="accessibility-panel"
            id="accessibility-panel"
            role="region"
            aria-label="Opções de acessibilidade"
            hidden={!accessibilityOpen}
          >
            <p className="eyebrow">Personalize a visualização</p>
            <fieldset className="accessibility-font-controls">
              <legend>Tamanho do texto</legend>
              <button
                type="button"
                aria-label="Diminuir tamanho do texto"
                disabled={fontScale === "normal"}
                onClick={() => onFontScaleChange(fontScale === "larger" ? "large" : "normal")}
              >
                A−
              </button>
              <button
                type="button"
                aria-label="Restaurar tamanho padrão do texto"
                aria-pressed={fontScale === "normal"}
                onClick={() => onFontScaleChange("normal")}
              >
                A
              </button>
              <button
                type="button"
                aria-label="Aumentar tamanho do texto"
                disabled={fontScale === "larger"}
                onClick={() => onFontScaleChange(fontScale === "normal" ? "large" : "larger")}
              >
                A+
              </button>
            </fieldset>
            <label className="accessibility-switch">
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(event) => onHighContrastChange(event.target.checked)}
              />
              Alto contraste
            </label>
            <label className="accessibility-switch">
              <input
                type="checkbox"
                checked={readingMode}
                onChange={(event) => onReadingModeChange(event.target.checked)}
              />
              Modo leitura (menos elementos visuais)
            </label>
            <label className="accessibility-switch">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(event) => onReducedMotionChange(event.target.checked)}
              />
              Reduzir movimento
            </label>
            <VLibrasLoader />
          </div>
        </nav>
      </div>
    </header>
  );
}

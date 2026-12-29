import {
  ArrowDown,
  ArrowRight,
  Brush,
  CircleHelp,
  Hand,
  Hammer,
  Heart,
  LayoutGrid,
  LockKeyhole,
  MapPin,
  Palette,
  Search,
  Scissors,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { categories, getCategoryLabel, type CategoryId } from "./data/categories";
import woodworkingPhoto from "./assets/austin-ramsey-rbi4q0-b-8g-unsplash.webp";
import workshopData from "./data/oficinas.json";
import HomeCarousel from "./components/HomeCarousel";
import Header, { type FontScale } from "./components/Header";
import Quiz from "./components/Quiz";
import WorkshopCard from "./components/WorkshopCard";
import { CepNotFoundError, formatCep, lookupCepCoordinates, validateCep } from "./lib/cep";
import {
  searchWorkshops,
  type SortDirection,
  type WorkshopCategoryFilter,
} from "./lib/workshops";
import type { Coordinates, Workshop } from "./types";

const workshops = workshopData as Workshop[];

const categoryIcon = {
  ceramica: Hand,
  croche: Heart,
  trico: Heart,
  bordado: Scissors,
  "costura-criativa": Scissors,
  marcenaria: Hammer,
  "pintura-em-tecido": Palette,
  macrame: Brush,
};

function getSharedResult(): CategoryId | null {
  const sharedCategory = new URLSearchParams(window.location.search).get("resultado");
  return categories.find(({ id }) => id === sharedCategory)?.id ?? null;
}

export default function App() {
  const [fontScale, setFontScale] = useState<FontScale>("normal");
  const [highContrast, setHighContrast] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [selectedCategory, setSelectedCategory] = useState<WorkshopCategoryFilter>("all");
  const [nameQuery, setNameQuery] = useState("");
  const [cep, setCep] = useState("");
  const [userCoordinates, setUserCoordinates] = useState<Coordinates | null>(null);
  const [outsideCoverage, setOutsideCoverage] = useState(false);
  const [sortDirection, setSortDirection] = useState<SortDirection>("nearest");
  const [visibleCount, setVisibleCount] = useState(6);
  const [openMapId, setOpenMapId] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [cepMessage, setCepMessage] = useState("");
  const [cepInvalid, setCepInvalid] = useState(false);
  const locationController = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = fontScale;
    root.dataset.highContrast = String(highContrast);
    root.dataset.readingMode = String(readingMode);
    root.dataset.reducedMotion = String(reducedMotion);
  }, [fontScale, highContrast, readingMode, reducedMotion]);

  const activeWorkshopCategories = useMemo(
    () => [...new Set(workshops.filter(({ ativo }) => ativo).map(({ categoria }) => categoria))],
    [],
  );
  const results = useMemo(
    () => searchWorkshops(workshops, selectedCategory, nameQuery, userCoordinates, sortDirection),
    [selectedCategory, nameQuery, userCoordinates, sortDirection],
  );
  const visibleResults = results.slice(0, visibleCount);

  function chooseCategory(category: WorkshopCategoryFilter, scrollToSearch = false) {
    setSelectedCategory(category);
    setVisibleCount(6);
    setOpenMapId(null);
    if (scrollToSearch) {
      document.getElementById("buscar")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function calculateDistance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCep(cep);
    if (!validation.valid) {
      setUserCoordinates(null);
      setOutsideCoverage(false);
      setCepMessage(validation.message);
      setCepInvalid(true);
      return;
    }

    locationController.current?.abort();
    const controller = new AbortController();
    locationController.current = controller;
    setLoadingLocation(true);
    setCepInvalid(false);
    setUserCoordinates(null);
    setOutsideCoverage(false);
    setCepMessage("Consultando ViaCEP e Nominatim para calcular a distância…");

    try {
      const location = await lookupCepCoordinates(validation.digits, fetch, controller.signal);
      setUserCoordinates(location.coordinates);
      setOutsideCoverage(location.isOutsideCoverage);
      setCepMessage(
        location.isOutsideCoverage
          ? "Este serviço cobre oficinas da cidade de São Paulo. Seu CEP está fora dessa área; as distâncias são apenas uma referência."
          : "Distâncias aproximadas em linha reta a partir da localização do CEP.",
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      setUserCoordinates(null);
      setCepMessage(
        error instanceof CepNotFoundError
          ? "O ViaCEP não reconheceu esse CEP. Confira os 8 dígitos e tente novamente. A lista segue disponível sem distâncias."
          : error instanceof Error
            ? `${error.message} A lista segue disponível sem distâncias.`
            : "Não foi possível calcular a distância. A lista segue disponível sem distâncias.",
      );
    } finally {
      if (locationController.current === controller) {
        locationController.current = null;
        setLoadingLocation(false);
      }
    }
  }

  function cancelLocationLookup() {
    locationController.current?.abort();
    locationController.current = null;
    setLoadingLocation(false);
  }

  function clearSearch() {
    cancelLocationLookup();
    setSelectedCategory("all");
    setNameQuery("");
    setCep("");
    setUserCoordinates(null);
    setOutsideCoverage(false);
    setSortDirection("nearest");
    setVisibleCount(6);
    setOpenMapId(null);
    setCepMessage("");
    setCepInvalid(false);
  }

  function updateNameQuery(value: string) {
    setNameQuery(value);
    setVisibleCount(6);
  }

  return (
    <>
      <Header
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        highContrast={highContrast}
        onHighContrastChange={setHighContrast}
        readingMode={readingMode}
        onReadingModeChange={setReadingMode}
        reducedMotion={reducedMotion}
        onReducedMotionChange={setReducedMotion}
      />
      <main id="conteudo">
        <section className="hero-section" id="inicio" aria-labelledby="hero-title">
          <div className="page-shell hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> Oficinas de artesanato · São Paulo</p>
              <h1 id="hero-title">Encontre oficinas de artesanato em São Paulo</h1>
              <p className="hero-description">
                Descubra ateliês de crochê, cerâmica, bordado e muito mais. Informe seu CEP e veja
                o que está mais perto.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#buscar">
                  Buscar oficinas perto de mim <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a className="button button-outline" href="#quiz">Fazer o quiz</a>
              </div>
            </div>
            <HomeCarousel reducedMotion={reducedMotion} readingMode={readingMode} />
          </div>
          <a className="scroll-cue" href="#buscar" aria-label="Ir para a busca de oficinas">
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </section>

        <div className="category-ribbon" aria-label="Técnicas de artesanato">
          <div className="category-ribbon-track">
            {categories.map(({ id, label }, index) => (
              <span key={id}>{label}{index < categories.length - 1 && <i aria-hidden="true">·</i>}</span>
            ))}
          </div>
        </div>

        <section className="search-section section-padding" id="buscar" aria-labelledby="search-title">
          <div className="page-shell">
            <div className="section-heading search-heading">
              <div>
                <p className="eyebrow">01 · Buscar</p>
                <h2 id="search-title">Oficinas perto de você</h2>
                <p>Escolha uma categoria, informe seu CEP e descubra os ateliês.</p>
              </div>
            </div>

            <form className="search-panel" onSubmit={calculateDistance} noValidate>
              <fieldset className="category-filter">
                <legend className="eyebrow">1 · Escolha a categoria</legend>
                <select
                  className="category-select"
                  aria-label="Categoria de oficina"
                  value={selectedCategory}
                  onChange={(event) => {
                    const value = event.target.value;
                    const category = value === "all"
                      ? "all"
                      : categories.find(({ id }) => id === value)?.id;
                    if (category) chooseCategory(category);
                  }}
                >
                  <option value="all">Todos</option>
                  {categories.map(({ id, label }) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
                <div className="category-options" role="group" aria-label="Categorias de oficina">
                  <button
                    className={`category-chip${selectedCategory === "all" ? " is-selected" : ""}`}
                    type="button"
                    aria-pressed={selectedCategory === "all"}
                    onClick={() => chooseCategory("all")}
                  >
                    <LayoutGrid size={15} aria-hidden="true" /> Todos
                  </button>
                  {categories.map(({ id, label }) => {
                    const Icon = categoryIcon[id];
                    return (
                      <button
                        key={id}
                        className={`category-chip${selectedCategory === id ? " is-selected" : ""}`}
                        type="button"
                        aria-pressed={selectedCategory === id}
                        onClick={() => chooseCategory(id)}
                      >
                        <Icon size={15} aria-hidden="true" /> {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="search-controls-grid">
                <div className="name-search-field">
                  <label className="eyebrow" htmlFor="atelier-name">Buscar pelo nome (opcional)</label>
                  <div className="input-wrap">
                    <Search size={19} aria-hidden="true" />
                    <input
                      id="atelier-name"
                      type="search"
                      placeholder="Ex.: Ateliê Linha e Laço"
                      value={nameQuery}
                      onChange={(event) => updateNameQuery(event.target.value)}
                    />
                  </div>
                </div>
                <div className="cep-field">
                  <label className="eyebrow" htmlFor="cep-input">2 · Seu CEP</label>
                  <div className="cep-controls">
                    <div className="input-wrap">
                      <Search size={19} aria-hidden="true" />
                      <input
                        id="cep-input"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={9}
                        placeholder="00000-000"
                        value={cep}
                        aria-describedby="cep-privacy cep-feedback"
                        aria-invalid={cepInvalid}
                        onChange={(event) => {
                          cancelLocationLookup();
                          setCep(formatCep(event.target.value));
                          setCepMessage("");
                          setCepInvalid(false);
                          setUserCoordinates(null);
                          setOutsideCoverage(false);
                        }}
                      />
                    </div>
                    <button className="button button-primary calculate-button" type="submit" disabled={loadingLocation}>
                      {loadingLocation ? <span className="spinner" aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
                      {loadingLocation ? "Calculando…" : "Calcular distância"}
                    </button>
                  </div>
                  <p className="privacy-note" id="cep-privacy">
                    <LockKeyhole size={14} aria-hidden="true" />
                    Ao calcular, enviamos o CEP à API da Trama no Azure para consultar o ViaCEP; a busca no mapa é feita pelo navegador no Nominatim. A Trama não armazena seu CEP.
                  </p>
                  <p
                    className={`form-feedback${outsideCoverage ? " is-warning" : ""}`}
                    id="cep-feedback"
                    role="status"
                    aria-live="polite"
                  >
                    {cepMessage}
                  </p>
                </div>

                <div className="sort-field">
                  <span className="eyebrow">3 · Ordenar por</span>
                  <div className="sort-toggle" role="group" aria-label="Ordenar oficinas">
                    <button
                      type="button"
                      aria-pressed={sortDirection === "nearest"}
                      className={sortDirection === "nearest" ? "is-selected" : ""}
                      disabled={!userCoordinates}
                      onClick={() => {
                        setSortDirection("nearest");
                        setVisibleCount(6);
                      }}
                    >
                      Mais próximas
                    </button>
                    <button
                      type="button"
                      aria-pressed={sortDirection === "farthest"}
                      className={sortDirection === "farthest" ? "is-selected" : ""}
                      disabled={!userCoordinates}
                      onClick={() => {
                        setSortDirection("farthest");
                        setVisibleCount(6);
                      }}
                    >
                      Mais distantes
                    </button>
                  </div>
                  {!userCoordinates && <p className="sort-hint">Calcule uma distância para ordenar por proximidade.</p>}
                </div>
              </div>
            </form>

            <div className="results-toolbar">
              <div>
                <h3>
                  {selectedCategory === "all"
                    ? "Todas as oficinas"
                    : `Oficinas de ${getCategoryLabel(selectedCategory)}`}
                </h3>
                <p aria-live="polite">
                  {results.length === 0
                    ? "Nenhuma oficina ativa nesta categoria"
                    : `Mostrando ${visibleResults.length} de ${results.length} · ${
                        userCoordinates
                          ? sortDirection === "nearest" ? "das mais próximas para as mais distantes" : "das mais distantes para as mais próximas"
                          : "oficinas em destaque primeiro"
                      }`}
                </p>
              </div>
              <button className="text-link clear-link" type="button" onClick={clearSearch}>Limpar filtros</button>
            </div>

            {results.length > 0 ? (
              <>
                <div className="workshop-grid">
                  {visibleResults.map((result, index) => (
                    <WorkshopCard
                      key={result.workshop.id}
                      result={result}
                      index={index}
                      mapOpen={openMapId === result.workshop.id}
                      origin={userCoordinates}
                      onToggleMap={() =>
                        setOpenMapId((current) =>
                          current === result.workshop.id ? null : result.workshop.id,
                        )
                      }
                    />
                  ))}
                </div>
                {visibleCount < results.length && (
                  <div className="load-more">
                    <button
                      className="button button-outline"
                      type="button"
                      onClick={() => setVisibleCount((count) => count + 6)}
                    >
                      Ver mais oficinas <ArrowDown size={16} aria-hidden="true" />
                    </button>
                    <span>Mostrando {visibleResults.length} de {results.length}</span>
                  </div>
                )}
              </>
            ) : workshops.some(({ ativo }) => ativo) ? (
              <div className="empty-state">
                <CircleHelp size={32} aria-hidden="true" />
                <h3>Nenhuma oficina encontrada por aqui</h3>
                <p>Tente outra categoria ou ajuste o nome do ateliê para ampliar a busca.</p>
              </div>
            ) : (
              <div className="empty-state">
                <Heart size={32} aria-hidden="true" />
                <h3>Estamos preparando nosso primeiro catálogo</h3>
                <p>
                  As oficinas serão publicadas depois que endereço, categoria e localização forem
                  conferidos. Enquanto isso, conheça as técnicas e descubra qual combina com você.
                </p>
                <a className="button button-outline" href="#artesanato">Conhecer o artesanato</a>
              </div>
            )}
          </div>
        </section>

        <section className="about-section section-padding" id="artesanato" aria-labelledby="about-title">
          <div className="page-shell about-grid">
            <div className="about-copy">
              <p className="eyebrow">02 · Conhecer</p>
              <h2 id="about-title">Artesanato é a arte de fazer com as mãos</h2>
              <p className="about-lede">
                É criar algo de forma manual, com técnicas aprendidas, praticadas e compartilhadas
                entre pessoas.
              </p>
              <p>
                De uma peça de cerâmica a um bordado, cada trabalho carrega escolhas, tempo e
                repertório de quem o faz. As técnicas artesanais atravessam gerações e continuam
                vivas quando são ensinadas, experimentadas e reinventadas.
              </p>
              <p>
                Em São Paulo, diferentes tradições e modos de criar se encontram em ateliês e
                oficinas. Aprender uma técnica é também conhecer outras formas de olhar para os
                materiais e para a cidade.
              </p>
              <div className="value-cards">
                <article><span aria-hidden="true">•</span><h3>Feito à mão</h3><p>Cada peça tem um jeito próprio.</p></article>
                <article><span aria-hidden="true">•</span><h3>Tempo e cuidado</h3><p>O processo importa tanto quanto o resultado.</p></article>
                <article><span aria-hidden="true">•</span><h3>Cultura viva</h3><p>Técnicas compartilhadas e reinventadas.</p></article>
              </div>
            </div>
            <div className="about-art">
              <img
                className="about-art-photo"
                src={woodworkingPhoto}
                alt="Mãos trabalhando em uma peça de madeira"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </section>

        <section className="quiz-section section-padding" id="quiz" aria-labelledby="quiz-title">
          <div className="page-shell">
            <div className="section-heading quiz-heading">
              <div>
                <p className="eyebrow">03 · Quiz</p>
                <h2 id="quiz-title">Descubra o artesanato ideal para você</h2>
              </div>
              <p>
                Responda 5 perguntas rápidas e receba uma sugestão de técnica para experimentar.
                Não existe resposta certa ou errada.
              </p>
            </div>
            <Quiz
              activeWorkshopCategories={activeWorkshopCategories}
              initialResult={getSharedResult()}
              onSelectCategory={(category) => chooseCategory(category, true)}
            />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-shell">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="brand brand-light" href="#inicio">
                <span className="brand-mark" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" />
                    <circle className="brand-stitch" cx="24" cy="24" r="14" />
                    <path d="M16 19h16M24 19v14" />
                  </svg>
                </span>
                <span>Trama</span>
              </a>
              <p>Oficinas de artesanato em São Paulo, de mão em mão.</p>
            </div>
            <div className="footer-column">
              <span className="eyebrow">Navegar</span>
              <a href="#inicio">Início</a>
              <a href="#buscar">Buscar oficinas</a>
              <a href="#artesanato">O que é artesanato</a>
              <a href="#quiz">Fazer o quiz</a>
            </div>
            <div className="footer-column">
              <span className="eyebrow">Categorias</span>
              {categories.slice(0, 4).map(({ id, label }) => (
                <a key={id} href="#buscar" onClick={() => chooseCategory(id)}>{label}</a>
              ))}
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Trama · Oficinas de artesanato em São Paulo</span>
            <span>CEP consultado pela API da Trama via ViaCEP e localização via Nominatim · Mapas © colaboradores do OpenStreetMap · CEP não armazenado pela Trama</span>
          </div>
        </div>
      </footer>
    </>
  );
}

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowUpLeft, ArrowUp, Box, Menu, X } from "lucide-react";
import { BrandSeal, BrandWord, Flourish } from "./Brand";
import { flavors, type FlavorId } from "./flavors";
import ProductViewer from "./ProductViewer";

const pages = [
  { id: "home", label: "الرئيسية" },
  { id: "flavors", label: "النكهات" },
  { id: "story", label: "حكايتنا" },
] as const;

type Page = (typeof pages)[number]["id"];

function Header({ active, onViewer }: { active: Page; onViewer: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }
    function onOutside(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [menuOpen]);

  return (
    <header className="site-header" ref={header}>
      <div className="site-header-inner shell">
        <a href="#home" className="brand" aria-label="الهاشمية، الرئيسية" onClick={() => setMenuOpen(false)}>
          <BrandSeal className="brand-seal" />
          <span className="brand-type" aria-hidden="true"><strong>الهاشمية</strong><small>حلاوة طحينية</small></span>
        </a>
        <nav id="site-navigation" className={`site-nav${menuOpen ? " is-open" : ""}`} aria-label="التنقل الرئيسي">
          {pages.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="header-viewer" aria-label="عرض 3D" onClick={() => { setMenuOpen(false); onViewer(); }}>
            <Box size={17} strokeWidth={1.65} aria-hidden="true" /><span><span className="header-viewer-prefix">عرض </span><bdi>3D</bdi></span>
          </button>
          <a className="header-whatsapp" href="https://wa.me/201003877201" target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا على واتساب">
            <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 3a9 9 0 0 0-7.82 13.46L3 21l4.68-1.14A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
              <path d="M9.47 7.52c-.17-.4-.34-.43-.51-.44h-.45c-.17 0-.42.06-.64.3-.22.24-.83.81-.83 1.99s.85 2.31.97 2.47c.12.16 1.67 2.69 4.17 3.66 2.07.81 2.49.65 2.94.61.45-.04 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.1-.22-.16-.47-.28l-1.72-.81c-.24-.09-.41-.12-.59.12-.17.24-.68.81-.83.97-.16.16-.31.18-.56.06-.24-.12-1.03-.38-1.97-1.23-.72-.66-1.21-1.47-1.35-1.72-.14-.24-.02-.38.11-.5l.37-.42c.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42l-.68-1.61Z" fill="currentColor" />
            </svg>
            <span>واتساب</span>
          </a>
          <button type="button" className="menu-toggle icon-button" ref={toggle} aria-controls="site-navigation" aria-expanded={menuOpen}
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ onViewer }: { onViewer: () => void }) {
  const hero = useRef<HTMLElement>(null);

  function move(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    hero.current?.style.setProperty("--pan-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 15}px`);
    hero.current?.style.setProperty("--pan-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 11}px`);
  }

  function center() {
    hero.current?.style.removeProperty("--pan-x");
    hero.current?.style.removeProperty("--pan-y");
  }

  return (
    <section id="home" className="hero" ref={hero} aria-labelledby="hero-title" onPointerMove={move} onPointerLeave={center}>
      <div className="hero-art" aria-hidden="true">
        <picture className="hero-picture">
          <source srcSet="/images/hero-mobile.webp" media="(max-width: 650px)" />
          <img className="hero-photo" src="/images/hero-halva.webp" alt="" width="1672" height="941" fetchPriority="high" />
        </picture>
        <div className="hero-shading" />
      </div>
      <div className="hero-pattern" aria-hidden="true" />
      <div className="hero-inner shell">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><Flourish /> حلاوة طحينية منذ ١٩٦٨</p>
          <h1 id="hero-title"><span className="sr-only">الهاشمية</span><BrandWord /></h1>
          <p className="hero-tagline">طعم أصيل من جيل لجيل</p>
          <p className="hero-description">ثلاث نكهات تجمعها حلاوة السمسم الأصيل.</p>
          <div className="hero-actions">
            <a href="#flavors" className="gold-button">اكتشف النكهات <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" /></a>
            <button type="button" className="hero-viewer" onClick={onViewer}>
              <span className="hero-viewer-icon"><Box size={18} strokeWidth={1.55} aria-hidden="true" /></span>
              <span>جرّب العرض <bdi>3D</bdi></span>
            </button>
          </div>
        </div>
      </div>
      <a href="#flavors" className="hero-scroll" aria-label="انتقل إلى النكهات"><ArrowDown size={16} strokeWidth={1.6} aria-hidden="true" /></a>
    </section>
  );
}

function Flavors({ onSelect }: { onSelect: (id: FlavorId) => void }) {
  return (
    <section id="flavors" className="flavors-section" aria-labelledby="flavors-title">
      <div className="shell">
        <div className="section-heading" data-reveal>
          <p className="eyebrow"><Flourish /> تشكيلة الهاشمية <Flourish /></p>
          <h2 id="flavors-title">لكل مزاج حلاوة</h2>
        </div>
        <div className="flavor-grid" data-reveal>
          {flavors.map((flavor) => (
            <button key={flavor.id} type="button" className="flavor-tile" aria-label={`استكشف ${flavor.name} بتقنية ثلاثية الأبعاد`}
              onClick={() => onSelect(flavor.id)}>
              <span className="flavor-photo">
                <img src={flavor.image} alt="" width="1040" height="780" loading="lazy" decoding="async" />
              </span>
              <span className="flavor-text">
                <span className="flavor-name">{flavor.name}</span>
                <span className="flavor-description">{flavor.description}</span>
                <span className="flavor-arrow" aria-hidden="true"><ArrowUpLeft size={20} strokeWidth={1.6} /></span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="story" className="story-section" aria-labelledby="story-title">
      <div className="story-pattern" aria-hidden="true" />
      <div className="story-inner shell" data-reveal>
        <div className="story-photo">
          <img src="/images/story-sesame.webp" alt="وعاء نحاسي مليء بحبات السمسم" width="1040" height="780" loading="lazy" decoding="async" />
        </div>
        <div className="story-copy">
          <p className="eyebrow"><Flourish /> من سنة ١٩٦٨</p>
          <h2 id="story-title">حكاية بدأت بالسمسم</h2>
          <p>منذ ١٩٦٨، والسمسم هو بداية حكاية الهاشمية. اتغيّرت النكهات، لكن فضل للقطعة نفس الطعم اللي بنحب نتشاركه.</p>
          <a href="#flavors" className="text-link">تعرّف على نكهاتنا <ArrowLeft size={17} strokeWidth={1.65} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner shell">
        <a href="#home" className="brand" aria-label="الهاشمية، الرئيسية">
          <BrandSeal className="brand-seal" />
          <span className="brand-type" aria-hidden="true"><strong>الهاشمية</strong><small>حلاوة طحينية منذ ١٩٦٨</small></span>
        </a>
        <p>جميع الحقوق محفوظة للهاشمية.</p>
        <a className="back-top" href="#home">العودة للأعلى <ArrowUp size={16} strokeWidth={1.65} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}

export default function App() {
  const [active, setActive] = useState<Page>("home");
  const [viewer, setViewer] = useState<FlavorId | null>(null);
  const openViewer = useCallback(() => setViewer("pistachio"), []);
  const closeViewer = useCallback(() => setViewer(null), []);

  useEffect(() => {
    let raf = 0;
    function updateActivePage() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const offset = Math.min(240, window.innerHeight * 0.34);
        let current: Page = "home";
        for (const { id } of pages) {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= offset) current = id;
        }
        setActive(current);
        raf = 0;
      });
    }
    updateActivePage();
    window.addEventListener("scroll", updateActivePage, { passive: true });
    window.addEventListener("resize", updateActivePage);
    return () => {
      window.removeEventListener("scroll", updateActivePage);
      window.removeEventListener("resize", updateActivePage);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("reveal-in");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.085 });
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a className="skip-link" href="#home">انتقل إلى المحتوى</a>
      <Header active={active} onViewer={openViewer} />
      <main>
        <Hero onViewer={openViewer} />
        <Flavors onSelect={setViewer} />
        <Story />
      </main>
      <Footer />
      {viewer && <ProductViewer initialFlavor={viewer} onClose={closeViewer} />}
    </>
  );
}

import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Box, Pause, Play, RotateCcw, Rotate3D, X, ZoomIn, ZoomOut } from "lucide-react";
import { flavors, getFlavor, type FlavorId } from "./flavors";
import type { SceneCommand, SceneStatus } from "./ProductScene";

const ProductScene = lazy(() => import("./ProductScene"));

export default function ProductViewer({ initialFlavor, onClose }: { initialFlavor: FlavorId; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [flavorId, setFlavorId] = useState(initialFlavor);
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [command, setCommand] = useState<SceneCommand | null>(null);
  const flavor = getFlavor(flavorId);
  const pause = useCallback(() => setPlaying(false), []);

  useEffect(() => {
    const el = dialog.current;
    const previousOverflow = document.body.style.overflow;
    const returnFocus = document.activeElement;
    el?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = previousOverflow;
      if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
    };
  }, []);

  function request(type: SceneCommand["type"]) {
    if (type === "reset") pause();
    setCommand((current) => ({ type, index: (current?.index ?? 0) + 1 }));
  }

  function dismissBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }

  return (
    <dialog ref={dialog} className="viewer" aria-labelledby="viewer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={dismissBackdrop}>
      <div className="viewer-header">
        <div className="viewer-header-title" id="viewer-title"><Box size={18} strokeWidth={1.55} aria-hidden="true" /> عرض ثلاثي الأبعاد</div>
        <button type="button" className="icon-button viewer-close" onClick={onClose} aria-label="إغلاق العرض" autoFocus><X size={21} aria-hidden="true" /></button>
      </div>
      <div className="viewer-layout" style={{ "--flavor-accent": flavor.accent, "--flavor-glow": flavor.glow } as CSSProperties}>
        <div className="viewer-info">
          <p className="eyebrow">نكهات الهاشمية</p>
          <div aria-live="polite" key={flavor.id} className="viewer-flavor-copy">
            <h2>{flavor.name}</h2>
            <p className="viewer-description">{flavor.detail}</p>
          </div>
          <fieldset className="viewer-flavors">
            <legend>اختر النكهة</legend>
            <div className="viewer-flavor-list">
              {flavors.map((item) => (
                <button type="button" key={item.id} className="viewer-flavor" aria-pressed={item.id === flavorId}
                  onClick={() => { if (item.id !== flavorId) setFlavorId(item.id); }}>
                  <img src={item.image} alt="" width="45" height="35" />
                  <span>{item.shortName}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="viewer-stage" data-status={status}>
          <div className="viewer-scene-area">
            <bdi className="viewer-degrees" aria-hidden="true">360&deg;</bdi>
            <Suspense fallback={null}>
              <ProductScene flavor={flavor} playing={playing} command={command} onManual={pause} onStatus={setStatus} />
            </Suspense>
            {status === "loading" && <span className="viewer-loading" role="status">جارٍ تجهيز المجسم</span>}
          </div>
          <div className="viewer-controls">
            <p id="viewer-instructions"><Rotate3D size={17} strokeWidth={1.6} aria-hidden="true" /> اسحب لتدوير المجسم</p>
            <div className="viewer-control-buttons" aria-label="التحكم في العرض" role="group">
              <button type="button" className="icon-button" aria-label={playing ? "إيقاف الدوران" : "تشغيل الدوران"} title={playing ? "إيقاف الدوران" : "تشغيل الدوران"} disabled={status === "loading"} onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>
              <button type="button" className="icon-button" aria-label="تكبير" title="تكبير" disabled={status === "loading"} onClick={() => request("in")}><ZoomIn size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-button" aria-label="تصغير" title="تصغير" disabled={status === "loading"} onClick={() => request("out")}><ZoomOut size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-button" aria-label="إرجاع الزاوية الأصلية" title="إرجاع الزاوية الأصلية" disabled={status === "loading"} onClick={() => request("reset")}><RotateCcw size={17} aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

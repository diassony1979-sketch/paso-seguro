import { useState } from "react";
import { Compass, MessageSquareHeart, BookOpenCheck, Hand } from "lucide-react";
import { AppSection } from "./types.ts";
import { SimulatorWorkspace } from "./components/SimulatorWorkspace.tsx";
import { LiveCompanion } from "./components/LiveCompanion.tsx";
import { SignalsReference } from "./components/SignalsReference.tsx";
import { PauseHelpModal } from "./components/PauseHelpModal.tsx";

export default function App() {
  const [section, setSection] = useState<AppSection>("simulador");
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseContext, setPauseContext] = useState("");

  const openPauseModal = (contextLabel = "") => {
    setPauseContext(contextLabel);
    setPauseModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar: contrato de 3 zonas */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zona 1: Título en una sola línea */}
          <button
            type="button"
            onClick={() => setSection("simulador")}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            Paso Seguro
          </button>

          {/* Zona 2: Enlaces de navegación en una línea */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Secciones principales">
            <button
              type="button"
              onClick={() => setSection("simulador")}
              className={`min-h-[40px] px-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                section === "simulador"
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              Simulador
            </button>
            <button
              type="button"
              onClick={() => setSection("en-vivo")}
              className={`min-h-[40px] px-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                section === "en-vivo"
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              En vivo
            </button>
            <button
              type="button"
              onClick={() => setSection("senales")}
              className={`min-h-[40px] px-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                section === "senales"
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              Señales
            </button>
          </nav>

          {/* Zona 3: 1 acción principal */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openPauseModal("")}
              className="min-h-[36px] md:min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Hand className="w-3.5 h-3.5" aria-hidden="true" />
              <span>¿Cuándo frenar?</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-20 md:pb-12">
        {section === "simulador" && <SimulatorWorkspace onRequestHelp={openPauseModal} />}
        {section === "en-vivo" && <LiveCompanion />}
        {section === "senales" && <SignalsReference />}
      </main>

      {/* Footer sobrio en desktop */}
      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4 text-xs text-slate-500">
          <span>Paso Seguro · Laboratorio de autonomía crítica para trámites digitales</span>
          <span>Las decisiones definitivas siempre permanecen en manos de la persona</span>
        </div>
      </footer>

      {/* Navegación inferior ergonómica para smartphone */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-3 items-center"
        aria-label="Navegación móvil"
      >
        <button
          type="button"
          onClick={() => setSection("simulador")}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            section === "simulador" ? "text-blue-700" : "text-slate-500"
          }`}
        >
          <Compass className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-none whitespace-nowrap">Simulador</span>
        </button>

        <button
          type="button"
          onClick={() => setSection("en-vivo")}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            section === "en-vivo" ? "text-blue-700" : "text-slate-500"
          }`}
        >
          <MessageSquareHeart className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-none whitespace-nowrap">En vivo</span>
        </button>

        <button
          type="button"
          onClick={() => setSection("senales")}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            section === "senales" ? "text-blue-700" : "text-slate-500"
          }`}
        >
          <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-none whitespace-nowrap">Señales</span>
        </button>
      </nav>

      <PauseHelpModal
        isOpen={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        defaultContext={pauseContext}
      />
    </div>
  );
}

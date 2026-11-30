import { useState } from "react";
import { X, ShieldAlert, Copy, Check, Hand } from "lucide-react";
import { WHEN_TO_PAUSE_RULES } from "../data/signalsGuide.ts";

interface PauseHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultContext?: string;
}

export function PauseHelpModal({ isOpen, onClose, defaultContext = "" }: PauseHelpModalProps) {
  const [stepName, setStepName] = useState(defaultContext);
  const [screenIssue, setScreenIssue] = useState("");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const builtMessage = `Hola, estoy haciendo un trámite digital${
    stepName.trim() ? ` (${stepName.trim()})` : ""
  } y preferí frenar un momento antes de tocar nada definitivo. ${
    screenIssue.trim()
      ? `Me trabé en esta parte: "${screenIssue.trim()}".`
      : "Me generó duda lo que me pide esta pantalla."
  } ¿Me ayudás a interpretar qué conviene hacer, sin que te pase mis claves ni datos personales?`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(builtMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-t-3xl md:rounded-2xl border border-slate-200 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="md:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto my-3" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 px-6 pt-3 md:pt-6 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-800 mb-1">
              <Hand className="w-4 h-4 text-rose-700" aria-hidden="true" />
              <span>Criterio de pausa activa</span>
            </div>
            <h2 id="pause-modal-title" className="text-xl font-bold text-slate-900">
              Frenar a tiempo también es resolver bien
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Cerrar panel de pausa"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              4 señales claras para frenar antes de seguir
            </h3>
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50">
              {WHEN_TO_PAUSE_RULES.map((rule) => (
                <li key={rule.id} className="p-4 flex items-start gap-3">
                  <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{rule.title}</p>
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{rule.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Armá un pedido de ayuda puntual (sin entregar tu celular ni claves)
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label htmlFor="pause-step" className="block text-xs font-medium text-slate-700 mb-1">
                  ¿En qué trámite o paso estás? (opcional)
                </label>
                <input
                  id="pause-step"
                  type="text"
                  value={stepName}
                  onChange={(e) => setStepName(e.target.value)}
                  placeholder="Ej: Turno médico, paso de validación de domicilio"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400"
                />
              </div>
              <div>
                <label htmlFor="pause-issue" className="block text-xs font-medium text-slate-700 mb-1">
                  ¿Qué cartel o duda te apareció?
                </label>
                <input
                  id="pause-issue"
                  type="text"
                  value={screenIssue}
                  onChange={(e) => setScreenIssue(e.target.value)}
                  placeholder="Ej: Me pide código Token o no sé si este botón envía todo"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-sm text-slate-800 leading-relaxed">{builtMessage}</p>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Mensaje copiado para WhatsApp</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copiar mensaje para pedir ayuda</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

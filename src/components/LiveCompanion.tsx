import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Eraser,
  ShieldCheck,
  Send,
  Loader2,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Hand,
} from "lucide-react";
import { ScreenAnalysisResult } from "../types.ts";
import { RiskIndicator } from "./RiskBadge.tsx";

const LIVE_PRESETS = [
  {
    id: "error504",
    label: "Error 504 al enviar",
    text: "Error 504 Gateway Time-out. El servidor tardó demasiado en responder al intentar confirmar la solicitud.",
    question: "¿Se envió mi trámite o tengo que apretar Enviar otra vez?",
  },
  {
    id: "envio",
    label: "Botón definitivo",
    text: "Al presionar 'Confirmar y presentar declaración jurada' los datos quedarán cerrados y no podrán modificarse por esta vía. Botones visibles: 'Volver a revisar' y 'Confirmar y presentar'.",
    question: "¿Qué pasa si toco Confirmar y presentar?",
  },
  {
    id: "sospecha",
    label: "Pedido sospechoso",
    text: "Página: tramite-subsidio-validacion.com.info. Mensaje: 'Últimas 2 horas para acreditar tu beneficio. Ingresá número de tarjeta, código de seguridad y clave Token bancaria'.",
    question: "¿Sigo con esto o freno?",
  },
];

export function LiveCompanion() {
  const [textInput, setTextInput] = useState("");
  const [userQuestion, setUserQuestion] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [redacting, setRedacting] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasRedactions, setHasRedactions] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ScreenAnalysisResult | null>(null);
  const [copiedHelp, setCopiedHelp] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);

  const drawImageOnCanvas = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxWidth = 720;
    const scale = Math.min(1, maxWidth / img.width);
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    setHasRedactions(false);
  };

  useEffect(() => {
    if (!imageDataUrl) return;
    const img = new Image();
    img.onload = () => {
      originalImageRef.current = img;
      drawImageOnCanvas(img);
    };
    img.src = imageDataUrl;
  }, [imageDataUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageDataUrl(reader.result);
        setRedacting(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const getCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintRedaction = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCanvasCoords(clientX, clientY);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    setHasRedactions(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!redacting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    paintRedaction(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!redacting || !isDrawing) return;
    paintRedaction(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleResetRedactions = () => {
    if (originalImageRef.current) {
      drawImageOnCanvas(originalImageRef.current);
    }
  };

  const handleRemoveImage = () => {
    setImageDataUrl(null);
    originalImageRef.current = null;
    setHasRedactions(false);
    setRedacting(false);
  };

  const handleAnalyze = async (overrideText?: string, overrideQuestion?: string) => {
    const payloadText = (overrideText ?? textInput).trim();
    const payloadQuestion = (overrideQuestion ?? userQuestion).trim();

    let exportedImageBase64: string | undefined;
    if (!overrideText && imageDataUrl && canvasRef.current) {
      exportedImageBase64 = canvasRef.current.toDataURL("image/jpeg", 0.82);
    }

    if (!payloadText && !exportedImageBase64) {
      setErrorMsg("Subí una captura de pantalla o pegá el mensaje del trámite que querés interpretar.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/analyze-screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: payloadText,
          userQuestion: payloadQuestion,
          imageBase64: exportedImageBase64,
          mimeType: exportedImageBase64 ? "image/jpeg" : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "No pudimos analizar esta consulta.");
        setLoading(false);
        return;
      }

      setResult(data as ScreenAnalysisResult);
    } catch {
      setErrorMsg(
        "No pudimos conectarnos con el servicio de análisis. Revisá tu conexión o consultá la pestaña Señales."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyHelp = async () => {
    if (!result?.mensajeParaPedirAyuda) return;
    try {
      await navigator.clipboard.writeText(result.mensajeParaPedirAyuda);
      setCopiedHelp(true);
      setTimeout(() => setCopiedHelp(false), 2000);
    } catch {
      setCopiedHelp(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Acompañamiento en vivo mientras hacés tu trámite
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Si estás en otra pestaña con un trámite real y dudás qué hace un botón o qué significa un cartel, traelo acá.
          Te explicamos consecuencias antes de que toques nada.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Carga de captura o texto + tapado de privacidad */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-5">
          {/* Ejemplos rápidos para probar */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              ¿Querés probar cómo responde? Elegí un ejemplo real frecuente:
            </p>
            <div className="flex flex-wrap gap-2">
              {LIVE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setTextInput(preset.text);
                    setUserQuestion(preset.question);
                    handleRemoveImage();
                    void handleAnalyze(preset.text, preset.question);
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subida de captura + pincel de privacidad */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-900">
                1. Captura de pantalla (opcional)
              </label>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Podés tapar tus datos</span>
              </span>
            </div>

            {!imageDataUrl ? (
              <label className="min-h-[88px] p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100/70 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors text-center">
                <Camera className="w-6 h-6 text-blue-700" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-800">
                  Subir captura o foto de la pantalla
                </span>
                <span className="text-xs text-slate-500">
                  Luego vas a poder pasar el dedo para tapar DNI, nombre o CBU antes de consultar
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setRedacting((v) => !v)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      redacting ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{redacting ? "Tapar datos con el dedo: Activo" : "Activar pincel para tapar datos"}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {hasRedactions && (
                      <button
                        type="button"
                        onClick={handleResetRedactions}
                        className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        Deshacer trazos
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      Quitar imagen
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-100">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="w-full h-auto block touch-none cursor-crosshair"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Pasá el dedo o mouse sobre números de documento, claves o direcciones para taparlos antes de enviar.
                </p>
              </div>
            )}
          </div>

          {/* Pegar texto o pregunta */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div>
              <label htmlFor="live-text" className="block text-sm font-semibold text-slate-900 mb-1.5">
                2. Copiá el texto, botón o cartel de error
              </label>
              <textarea
                id="live-text"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Ej: Me aparece un botón que dice 'Presentar DDJJ definitiva' o un cartel que dice 'Error 403'."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="live-question" className="block text-sm font-semibold text-slate-900 mb-1.5">
                ¿Qué te preocupa que pase? (opcional)
              </label>
              <input
                id="live-question"
                type="text"
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                placeholder="Ej: Tengo miedo de que si toco acá no pueda corregir después"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-900">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleAnalyze()}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Analizando qué pasa si avanzás...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Anticipar qué hace esta pantalla</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Columna derecha: Lectura anticipatoria estructurada */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6">
          {!result && !loading && (
            <div className="py-10 px-4 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                <Hand className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                La decisión siempre queda en tus manos
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Acá vas a ver una explicación clara de lo que muestra la pantalla, qué botones se pueden deshacer y
                cuándo conviene frenar para pedir ayuda.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">
                Leyendo botones, mensajes y señales de riesgo...
              </p>
              <p className="text-xs text-slate-500">
                Recordá que vos elegís qué botón tocar en tu trámite real.
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-5">
              {/* Criterio: Seguir / Revisar / Frenar */}
              <div
                className={`p-4 rounded-xl border space-y-1.5 ${
                  result.criterioNivel === "seguro"
                    ? "bg-emerald-50/70 border-emerald-200"
                    : result.criterioNivel === "revisar"
                    ? "bg-amber-50/70 border-amber-200"
                    : "bg-rose-50/70 border-rose-200"
                }`}
              >
                <RiskIndicator level={result.criterioNivel} label={result.criterioTitulo} />
                <p className="text-sm text-slate-800 leading-relaxed pt-1">{result.criterioMotivo}</p>
              </div>

              {/* Qué pasa */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">Qué está pasando en esta pantalla</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{result.quePasa}</p>
              </div>

              {/* Qué hace cada botón */}
              {result.botonesYAcciones.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">Qué ocurre si tocás cada opción</h4>
                  <ul className="space-y-2">
                    {result.botonesYAcciones.map((btn, idx) => (
                      <li
                        key={`${btn.etiqueta}-${idx}`}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{btn.etiqueta}</span>
                          {btn.esReversible ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                              <span>Permite volver atrás</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                              <span>Definitivo o riesgoso</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{btn.queHace}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Señales a revisar */}
              {result.senalesDeAlerta.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">Qué mirar antes de decidir</h4>
                  <ul className="space-y-1.5">
                    {result.senalesDeAlerta.map((item, i) => (
                      <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                        <span className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums">
                          {String(i + 1).padStart(2, "0")}.
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Mensaje listo para pedir ayuda */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="text-xs font-bold text-slate-900">
                  Si decidís frenar y consultar, copiá este mensaje (no incluye datos personales):
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{result.mensajeParaPedirAyuda}</p>
                <button
                  type="button"
                  onClick={handleCopyHelp}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {copiedHelp ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      <span>Mensaje copiado</span>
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
          )}
        </section>
      </div>
    </div>
  );
}

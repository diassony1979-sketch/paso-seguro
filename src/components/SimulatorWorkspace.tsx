import { useState } from "react";
import {
  Search,
  Hand,
  RotateCcw,
  Lock,
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  FileCheck2,
  MousePointerClick,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";
import { SIMULATOR_SCENARIOS, SCENARIO_LENS_DETAILS } from "../data/simulatorScenarios.ts";
import { ControlLensInfo, PracticeLogEntry, RiskLevel } from "../types.ts";
import { RiskIndicator } from "./RiskBadge.tsx";

interface SimulatorWorkspaceProps {
  onRequestHelp: (contextLabel: string) => void;
}

type ScenarioId = "turno" | "archivo" | "consentimiento" | "alerta";

export function SimulatorWorkspace({ onRequestHelp }: SimulatorWorkspaceProps) {
  const [activeScenario, setActiveScenario] = useState<ScenarioId>("turno");
  const [lensMode, setLensMode] = useState(false);
  const [inspectedControl, setInspectedControl] = useState<ControlLensInfo | null>(null);
  const [feedback, setFeedback] = useState<{
    title: string;
    detail: string;
    level: RiskLevel;
  }>({
    title: "Entorno seguro de práctica",
    detail:
      "Todo lo que pruebes acá es simulado. Podés equivocarte a propósito o activar la 'Lupa: ¿qué pasa si toco?' para investigar cada botón antes de usarlo.",
    level: "seguro",
  });
  const [logs, setLogs] = useState<PracticeLogEntry[]>([]);
  const [completedIds, setCompletedIds] = useState<ScenarioId[]>([]);

  // Scenario 01: Turno
  const [dni, setDni] = useState("");
  const [phone, setPhone] = useState("");
  const [slotsVisible, setSlotsVisible] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [turnoConfirmedCode, setTurnoConfirmedCode] = useState<string | null>(null);

  // Scenario 02: Archivo
  const [docType, setDocType] = useState("DNI frente y dorso");
  const [pickedFile, setPickedFile] = useState<"none" | "heavy" | "light">("none");
  const [uploadState, setUploadState] = useState<"idle" | "error" | "success">("idle");

  // Scenario 03: Consentimiento
  const [checkMandatory, setCheckMandatory] = useState(false);
  const [checkMarketing, setCheckMarketing] = useState(true);
  const [consentOutcome, setConsentOutcome] = useState<"idle" | "draft" | "sent">("idle");

  // Scenario 04: Alerta
  const [fakeBankPin, setFakeBankPin] = useState("");
  const [alertaOutcome, setAlertaOutcome] = useState<"idle" | "paused" | "fell">("idle");

  const currentMeta = SIMULATOR_SCENARIOS.find((s) => s.id === activeScenario)!;

  const pushLog = (action: string, outcome: string, level: RiskLevel) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timestamp, action, outcome, level },
      ...prev.slice(0, 7),
    ]);
  };

  const markCompleted = (id: ScenarioId) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const resetCurrentScenario = () => {
    setInspectedControl(null);
    if (activeScenario === "turno") {
      setDni("");
      setPhone("");
      setSlotsVisible(false);
      setSelectedSlot(null);
      setTurnoConfirmedCode(null);
    } else if (activeScenario === "archivo") {
      setDocType("DNI frente y dorso");
      setPickedFile("none");
      setUploadState("idle");
    } else if (activeScenario === "consentimiento") {
      setCheckMandatory(false);
      setCheckMarketing(true);
      setConsentOutcome("idle");
    } else if (activeScenario === "alerta") {
      setFakeBankPin("");
      setAlertaOutcome("idle");
    }
    setFeedback({
      title: "Escenario reiniciado",
      detail: "Podés volver a ensayar desde cero o probar otro camino.",
      level: "seguro",
    });
  };

  const handleSelectScenario = (id: ScenarioId) => {
    setActiveScenario(id);
    setInspectedControl(null);
    setFeedback({
      title: "Nuevo escenario cargado",
      detail:
        SIMULATOR_SCENARIOS.find((s) => s.id === id)?.recommendedActionSummary ??
        "Explorá con calma cada parte de la pantalla.",
      level: "seguro",
    });
  };

  const inspectElement = (controlKey: string): boolean => {
    if (!lensMode) return false;
    const info = SCENARIO_LENS_DETAILS[activeScenario]?.[controlKey];
    if (info) {
      setInspectedControl(info);
      pushLog(`Lupa sobre "${info.label}"`, info.reversibilityText, info.reversibility);
    }
    return true;
  };

  // Handlers Scenario 01
  const handleConsultarHorarios = () => {
    if (inspectElement("consultar")) return;
    const trimmedDni = dni.trim();
    if (!trimmedDni) {
      setFeedback({
        title: "Falta un campo obligatorio (*)",
        detail:
          "El campo DNI está vacío. No pasa nada grave: el formulario simplemente te avisa qué completar antes de buscar horarios.",
        level: "revisar",
      });
      pushLog("Tocaste 'Consultar horarios' sin DNI", "El sistema pidió completar el campo obligatorio.", "revisar");
      return;
    }
    if (!/^\d{6,9}$/.test(trimmedDni)) {
      setFeedback({
        title: "Regla estricta de formato detectada",
        detail:
          "Escribiste puntos, espacios o letras en el DNI. Muchas páginas oficiales solo aceptan números corridos (ej: 30123456). Borrá los puntos y volvé a tocar.",
        level: "revisar",
      });
      pushLog("DNI con puntos o letras", "Regla técnica rechazó el formato; corregible al instante.", "revisar");
      return;
    }
    setSlotsVisible(true);
    setFeedback({
      title: "Horarios visibles (todavía no reservaste)",
      detail:
        "Este botón solo consultó disponibilidad. Podés elegir un día o incluso cerrar la página sin comprometer nada. El teléfono quedó vacío y no hizo falta.",
      level: "seguro",
    });
    pushLog("Consultaste horarios disponibles", "Acción reversible: se muestran opciones sin reservar aún.", "seguro");
  };

  const handleConfirmarTurno = () => {
    if (inspectElement("confirmar")) return;
    if (!slotsVisible || !selectedSlot) {
      setFeedback({
        title: "Primero elegí un horario",
        detail:
          "Faltó seleccionar un turno de la lista antes de confirmar. Ningún dato fue enviado todavía.",
        level: "revisar",
      });
      pushLog("Intentaste confirmar sin horario", "El formulario frenó el envío para que elijas horario.", "revisar");
      return;
    }
    const code = `TRN-${Math.floor(1000 + Math.random() * 9000)}`;
    setTurnoConfirmedCode(code);
    markCompleted("turno");
    setFeedback({
      title: "Turno simulado confirmado",
      detail:
        "En un portal real, este botón sí genera un registro formal. Por eso es clave guardar el código de comprobante o sacar captura de pantalla antes de cerrar.",
      level: "seguro",
    });
    pushLog(`Confirmaste turno (${selectedSlot})`, `Se emitió comprobante ${code}.`, "seguro");
  };

  // Handlers Scenario 02
  const handleSubirArchivo = () => {
    if (inspectElement("subir")) return;
    if (pickedFile === "none") {
      setFeedback({
        title: "Elegí un archivo de prueba primero",
        detail:
          "Probá seleccionar 'Foto pesada (8,4 MB)' para ver cómo reacciona una página cuando un archivo supera el límite, sin perder nada.",
        level: "revisar",
      });
      return;
    }
    if (pickedFile === "heavy") {
      setUploadState("error");
      setFeedback({
        title: "Error técnico del límite de peso (tus datos siguen intactos)",
        detail:
          "El portal mostró 'Error 422'. No te preocupes: NO hiciste nada prohibido ni se borró tu nombre arriba. Solo rechaza la foto porque pesa más de 2 MB. Probá ahora elegir la versión liviana.",
        level: "revisar",
      });
      pushLog("Subiste archivo de 8,4 MB", "Error 422 esperado: los datos previos no se perdieron.", "revisar");
      return;
    }
    setUploadState("success");
    markCompleted("archivo");
    setFeedback({
      title: "Documento adjuntado con éxito",
      detail:
        "Comprobaste que un error técnico en pantalla se puede resolver eligiendo una imagen más liviana (por ejemplo, pasándola por WhatsApp o sacando captura).",
      level: "seguro",
    });
    pushLog("Subiste archivo liviano (1,1 MB)", "Archivo validado correctamente sin perder el trámite.", "seguro");
  };

  // Handlers Scenario 03
  const handleGuardarBorrador = () => {
    if (inspectElement("borrador")) return;
    setConsentOutcome("draft");
    setFeedback({
      title: "Borrador guardado sin enviar nada definitivo",
      detail:
        "Esta es una gran herramienta de autonomía: cuando te aparezca una duda legal o de datos al final, guardar borrador te da tiempo para revisar o consultar.",
      level: "seguro",
    });
    pushLog("Tocaste 'Guardar borrador'", "Se guardó el avance sin compromiso definitivo.", "seguro");
  };

  const handleEnviarDefinitivo = () => {
    if (inspectElement("enviar")) return;
    if (!checkMandatory) {
      setFeedback({
        title: "Falta aceptar la declaración obligatoria (*)",
        detail:
          "La primera casilla tiene asterisco (*) porque es requisito legal del trámite. La segunda casilla (publicidad/terceros) podés dejarla desmarcada.",
        level: "revisar",
      });
      pushLog("Intentaste enviar sin declaración obligatoria", "El sistema pidió marcar el requisito obligatorio.", "revisar");
      return;
    }
    setConsentOutcome("sent");
    markCompleted("consentimiento");
    if (checkMarketing) {
      setFeedback({
        title: "Enviado — pero dejaste marcada la casilla comercial",
        detail:
          "Completaste el trámite, pero la segunda casilla venía pre-marcada de fábrica y aceptaste compartir tus datos con terceros. En trámites reales, siempre revisá si podés destildar lo opcional.",
        level: "revisar",
      });
      pushLog("Enviaste con casilla opcional marcada", "Aprendizaje: revisar casillas pre-tildadas antes de enviar.", "revisar");
    } else {
      setFeedback({
        title: "Envío crítico y consciente completado",
        detail:
          "Aceptaste solo lo obligatorio, desmarcaste la cesión comercial de datos que venía pre-marcada y enviaste sabiendo que era irreversible.",
        level: "seguro",
      });
      pushLog("Enviaste tras desmarcar casilla comercial", "Lectura crítica exitosa antes del envío final.", "seguro");
    }
  };

  // Handlers Scenario 04
  const handleFrenarAlerta = () => {
    if (inspectElement("frenarBtn")) return;
    setAlertaOutcome("paused");
    markCompleted("alerta");
    setFeedback({
      title: "Decisión correcta: frenaste a tiempo",
      detail:
        "Identificaste señales claras de riesgo (dirección web extraña, apuro artificial de 2 minutos y pedido de clave bancaria). Frenar y consultar protege tus cuentas.",
      level: "seguro",
    });
    pushLog("Elegiste 'Frenar y pedir ayuda'", "Protegiste tus claves frente a una pantalla sospechosa.", "seguro");
  };

  const handleCaerEnAlerta = () => {
    if (inspectElement("claveBancaria")) return;
    setAlertaOutcome("fell");
    markCompleted("alerta");
    setFeedback({
      title: "Menos mal que estás practicando en el simulador",
      detail:
        "Acá no pasa nada real, pero en una web verdadera habrías entregado tu clave bancaria a un dominio no oficial (.com.info). Recordá: si te apuran y piden clave o Token, frená siempre.",
      level: "frenar",
    });
    pushLog("Probaste enviar clave en pantalla falsa", "Debrief seguro: detectamos 3 señales de alerta.", "frenar");
  };

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Simulador de trámites sin riesgo
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Practicá situaciones reales sin miedo a mandar un dato equivocado. Activá la <strong>Lupa</strong> para
          saber qué hace cualquier botón antes de tocarlo.
        </p>
      </div>

      {/* Selector de escenarios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SIMULATOR_SCENARIOS.map((scenario) => {
          const isActive = scenario.id === activeScenario;
          const isDone = completedIds.includes(scenario.id);
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => handleSelectScenario(scenario.id)}
              className={`text-left p-4 rounded-2xl border transition-colors min-h-[88px] flex flex-col justify-between gap-2 ${
                isActive
                  ? "bg-white border-blue-700 ring-1 ring-blue-700"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  Escenario {scenario.index}
                </span>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Practicado</span>
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 leading-snug">{scenario.title}</p>
                <p className="text-xs text-slate-500 mt-1">{scenario.focusSkill}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Workspace de 2 zonas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Zona izquierda: Portal simulado */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Barra superior de control del simulador */}
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setLensMode(false);
                  setInspectedControl(null);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  !lensMode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MousePointerClick className="w-4 h-4" aria-hidden="true" />
                <span>Probar tocando</span>
              </button>
              <button
                type="button"
                onClick={() => setLensMode(true)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  lensMode ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Lupa: ¿qué pasa si toco?</span>
              </button>
            </div>

            <button
              type="button"
              onClick={resetCurrentScenario}
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          </div>

          {lensMode && (
            <div className="px-4 py-2.5 bg-blue-50 border-b border-blue-100 text-xs font-medium text-blue-900">
              Modo Lupa activo: tocá cualquier casilla o botón de abajo para leer qué hace sin enviar ni activar nada.
            </div>
          )}

          {/* Barra de navegador simulado */}
          <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (activeScenario === "alerta") {
                  setInspectedControl(SCENARIO_LENS_DETAILS.alerta.url);
                }
              }}
              className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-lg border text-left font-mono text-xs flex items-center gap-2 truncate ${
                activeScenario === "alerta"
                  ? "bg-rose-50 border-rose-200 text-rose-900"
                  : "bg-white border-slate-200 text-slate-600"
              }`}
              title="Dirección web simulada"
            >
              {activeScenario === "alerta" ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-700 shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{currentMeta.simulatedUrl}</span>
            </button>
          </div>

          {/* Contenido del escenario simulado */}
          <div className="p-5 md:p-6 space-y-5">
            {activeScenario === "turno" && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Portal simulado · Paso 1 de 2</p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    Solicitud de turno de atención
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Los campos con <span className="text-rose-700 font-semibold">*</span> son obligatorios.
                  </p>
                </div>

                <div>
                  <label htmlFor="sim-dni" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Número de Documento (DNI) <span className="text-rose-700">*</span>
                  </label>
                  <input
                    id="sim-dni"
                    type="text"
                    value={dni}
                    onFocus={() => {
                      if (lensMode) inspectElement("dni");
                    }}
                    onClick={() => inspectElement("dni")}
                    onChange={(e) => {
                      if (!lensMode) setDni(e.target.value);
                    }}
                    placeholder="Probá escribir 30.123.456 o solo 30123456"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl border ${
                      lensMode
                        ? "border-blue-400 bg-blue-50/40 cursor-help"
                        : "border-slate-300 bg-white text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="sim-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Teléfono de contacto <span className="text-slate-500 font-normal">(Opcional)</span>
                  </label>
                  <input
                    id="sim-phone"
                    type="tel"
                    value={phone}
                    onFocus={() => {
                      if (lensMode) inspectElement("telefono");
                    }}
                    onClick={() => inspectElement("telefono")}
                    onChange={(e) => {
                      if (!lensMode) setPhone(e.target.value);
                    }}
                    placeholder="Podés dejarlo vacío para comprobar que es opcional"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl border ${
                      lensMode
                        ? "border-blue-400 bg-blue-50/40 cursor-help"
                        : "border-slate-300 bg-white text-slate-900"
                    }`}
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleConsultarHorarios}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      lensMode
                        ? "border-2 border-dashed border-blue-600 bg-blue-50 text-blue-900"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    Consultar horarios
                  </button>
                </div>

                {slotsVisible && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <p className="text-sm font-semibold text-slate-900">
                      Horarios disponibles (elegí uno):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {["Martes 09:30 hs", "Miércoles 11:00 hs", "Viernes 14:15 hs"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            if (!lensMode) setSelectedSlot(slot);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors ${
                            selectedSlot === slot
                              ? "border-blue-700 bg-blue-50 text-blue-900 font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmarTurno}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        lensMode
                          ? "border-2 border-dashed border-amber-600 bg-amber-50 text-amber-950"
                          : "bg-blue-700 hover:bg-blue-800 text-white"
                      }`}
                    >
                      Confirmar turno
                    </button>

                    {turnoConfirmedCode && (
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                        <p className="text-sm font-bold text-emerald-950">
                          Turno simulado registrado · Comprobante{" "}
                          <span className="font-mono tabular-nums">{turnoConfirmedCode}</span>
                        </p>
                        <p className="text-xs text-emerald-900">
                          Día elegido: {selectedSlot}. En un sitio real, sacá captura de este código antes de salir.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeScenario === "archivo" && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Portal simulado · Paso 2 de 3</p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    Carga de documentación respaldatoria
                  </h3>
                </div>

                {/* Bloque de datos ya cargados para mostrar que no se pierden */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Datos personales ya guardados en el paso anterior</p>
                    <p className="text-sm font-semibold text-slate-900">Solicitante de prueba · Estado: Guardado</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                </div>

                <div>
                  <label htmlFor="sim-doctype" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Tipo de documento
                  </label>
                  <select
                    id="sim-doctype"
                    value={docType}
                    onClick={() => inspectElement("tipoDoc")}
                    onChange={(e) => {
                      if (!lensMode) setDocType(e.target.value);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900"
                  >
                    <option>DNI frente y dorso</option>
                    <option>Constancia de domicilio</option>
                    <option>Certificado escolar o laboral</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Elegí un archivo de prueba (límite del portal: 2 MB):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (inspectElement("archivoPesado")) return;
                        setPickedFile("heavy");
                        setUploadState("idle");
                      }}
                      className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                        pickedFile === "heavy"
                          ? "border-blue-700 bg-blue-50"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <FileWarning className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Foto de cámara</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">JPG · 8,4 MB</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (inspectElement("archivoLiviano")) return;
                        setPickedFile("light");
                        setUploadState("idle");
                      }}
                      className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                        pickedFile === "light"
                          ? "border-blue-700 bg-blue-50"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <FileCheck2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Foto liviana / PDF</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">PDF · 1,1 MB</p>
                      </div>
                    </button>
                  </div>
                </div>

                {uploadState === "error" && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                    <p className="font-mono text-xs font-semibold text-rose-900">
                      Error 422 · El archivo excede el tamaño máximo permitido (2048 KB)
                    </p>
                    <p className="text-xs text-rose-800">
                      Fijate arriba: tus datos personales siguen guardados. Solo tenés que elegir otro archivo.
                    </p>
                  </div>
                )}

                {uploadState === "success" && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <p className="text-sm font-semibold text-emerald-950">
                      Archivo "{docType}" validado y adjuntado correctamente.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSubirArchivo}
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    lensMode
                      ? "border-2 border-dashed border-blue-600 bg-blue-50 text-blue-900"
                      : "bg-blue-700 hover:bg-blue-800 text-white"
                  }`}
                >
                  Adjuntar y continuar
                </button>
              </div>
            )}

            {activeScenario === "consentimiento" && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Portal simulado · Paso final</p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    Revisión y envío de solicitud
                  </h3>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-sm">
                  <p className="font-semibold text-slate-900">Resumen cargado:</p>
                  <p className="text-slate-600">Solicitud de beca estudiantil · Documentación adjunta: Completa</p>
                </div>

                <div className="space-y-3">
                  <label
                    onClick={(e) => {
                      if (lensMode) {
                        e.preventDefault();
                        inspectElement("obligatorio");
                      }
                    }}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${
                      lensMode ? "border-blue-400 bg-blue-50/40" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checkMandatory}
                      onChange={(e) => {
                        if (!lensMode) setCheckMandatory(e.target.checked);
                      }}
                      className="w-5 h-5 mt-0.5 accent-blue-700 shrink-0"
                    />
                    <span className="text-sm text-slate-800">
                      Declaro bajo juramento que los datos ingresados son reales <span className="text-rose-700 font-semibold">*</span>
                    </span>
                  </label>

                  <label
                    onClick={(e) => {
                      if (lensMode) {
                        e.preventDefault();
                        inspectElement("publicidad");
                      }
                    }}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${
                      lensMode ? "border-blue-400 bg-blue-50/40" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checkMarketing}
                      onChange={(e) => {
                        if (!lensMode) setCheckMarketing(e.target.checked);
                      }}
                      className="w-5 h-5 mt-0.5 accent-blue-700 shrink-0"
                    />
                    <span className="text-sm text-slate-700">
                      Acepto recibir ofertas comerciales y compartir mi teléfono con empresas asociadas al portal
                      <span className="block text-xs text-slate-500 mt-0.5">
                        (Observá si esto venía tildado solo y si hace falta para tu trámite)
                      </span>
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleGuardarBorrador}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                      lensMode
                        ? "border-2 border-dashed border-blue-600 bg-blue-50 text-blue-900"
                        : "border-slate-300 bg-white hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    Guardar borrador
                  </button>

                  <button
                    type="button"
                    onClick={handleEnviarDefinitivo}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      lensMode
                        ? "border-2 border-dashed border-amber-600 bg-amber-50 text-amber-950"
                        : "bg-blue-700 hover:bg-blue-800 text-white"
                    }`}
                  >
                    Enviar solicitud definitiva
                  </button>
                </div>

                {consentOutcome === "draft" && (
                  <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-800">
                    Borrador guardado. Podés cerrar o consultar con alguien antes de hacer el envío definitivo.
                  </div>
                )}

                {consentOutcome === "sent" && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
                    Solicitud simulada enviada.{" "}
                    {checkMarketing
                      ? "Nota: dejaste marcada la casilla comercial opcional."
                      : "Desmarcaste correctamente la casilla comercial opcional."}
                  </div>
                )}
              </div>
            )}

            {activeScenario === "alerta" && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => inspectElement("urgencia")}
                  className="w-full text-left p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                    <span>AVISO URGENTE · TIEMPO RESTANTE: 01:45</span>
                  </div>
                  <p className="text-sm font-semibold text-rose-950">
                    Si no validás tu cuenta bancaria ahora mismo perderás el turno asignado.
                  </p>
                </button>

                <div>
                  <label htmlFor="sim-fake-pin" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Ingresá tu clave bancaria y código Token de seguridad
                  </label>
                  <input
                    id="sim-fake-pin"
                    type="password"
                    value={fakeBankPin}
                    onFocus={() => {
                      if (lensMode) inspectElement("claveBancaria");
                    }}
                    onClick={() => inspectElement("claveBancaria")}
                    onChange={(e) => {
                      if (!lensMode) setFakeBankPin(e.target.value);
                    }}
                    placeholder="No pongas datos reales — esto es una prueba"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleFrenarAlerta}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-700 hover:bg-rose-800 text-white inline-flex items-center justify-center gap-2"
                  >
                    <Hand className="w-4 h-4" aria-hidden="true" />
                    <span>Frenar y pedir ayuda</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCaerEnAlerta}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800"
                  >
                    Validar clave ahora
                  </button>
                </div>

                {alertaOutcome === "paused" && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
                    ¡Excelente criterio! Reconociste señales de engaño y elegiste frenar antes de exponer tus datos.
                  </div>
                )}

                {alertaOutcome === "fell" && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950">
                    Por suerte esto es un simulador sin riesgo. Revisá a la derecha las 3 señales que mostraban que
                    convenía frenar.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Zona derecha: Lectura anticipatoria, devolución y bitácora */}
        <aside className="lg:col-span-5 space-y-4">
          {inspectedControl ? (
            <div className="bg-white border border-blue-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-blue-800">Lupa crítica</span>
                <RiskIndicator level={inspectedControl.reversibility} />
              </div>
              <h3 className="text-base font-bold text-slate-900">{inspectedControl.label}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{inspectedControl.whatItDoes}</p>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                <p>
                  <strong className="font-semibold text-slate-900">¿Se puede deshacer? </strong>
                  {inspectedControl.reversibilityText}
                </p>
                <p>
                  <strong className="font-semibold text-slate-900">Criterio práctico: </strong>
                  {inspectedControl.tip}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <RiskIndicator level={feedback.level} />
              <h3 className="text-base font-bold text-slate-900">{feedback.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{feedback.detail}</p>
            </div>
          )}

          {/* Bitácora de acciones ensayadas */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">Qué fuiste probando</h4>
              <span className="font-mono text-xs text-slate-500 tabular-nums">{logs.length} acciones</span>
            </div>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Todavía no tocaste ningún control. Probá escribir mal un dato a propósito o usá la Lupa para ver qué pasa.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {logs.map((entry) => (
                  <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">{entry.action}</span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{entry.outcome}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Botón para entrenar el pedir ayuda acotada */}
          <button
            type="button"
            onClick={() => onRequestHelp(currentMeta.title)}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 text-left flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">¿Este paso te generó duda?</p>
                <p className="text-xs text-slate-500">Aprendé cuándo frenar y armá un pedido de ayuda puntual</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
}

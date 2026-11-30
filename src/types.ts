export type AppSection = "simulador" | "en-vivo" | "senales";

export type RiskLevel = "seguro" | "revisar" | "frenar";

export interface ControlLensInfo {
  id: string;
  label: string;
  whatItDoes: string;
  reversibility: RiskLevel;
  reversibilityText: string;
  tip: string;
}

export interface SimulatorScenarioMeta {
  id: "turno" | "archivo" | "consentimiento" | "alerta";
  index: string;
  title: string;
  subtitle: string;
  focusSkill: string;
  simulatedUrl: string;
  recommendedActionSummary: string;
}

export interface PracticeLogEntry {
  id: string;
  timestamp: string;
  action: string;
  outcome: string;
  level: RiskLevel;
}

export interface ScreenAnalysisResult {
  quePasa: string;
  criterioNivel: RiskLevel;
  criterioTitulo: string;
  criterioMotivo: string;
  botonesYAcciones: Array<{
    etiqueta: string;
    queHace: string;
    esReversible: boolean;
  }>;
  senalesDeAlerta: string[];
  mensajeParaPedirAyuda: string;
}

export interface ErrorDictionaryEntry {
  id: string;
  category: "sesion" | "datos" | "archivo" | "sistema";
  screenMessage: string;
  plainMeaning: string;
  whoseFault: string;
  whatToDo: string;
  shouldPause: boolean;
}

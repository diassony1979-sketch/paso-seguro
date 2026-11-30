import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface AnalyzeRequestBody {
  text?: string;
  imageBase64?: string;
  mimeType?: string;
  userQuestion?: string;
}

const SYSTEM_INSTRUCTION = `Sos un asistente pedagógico de lectura crítica para personas que están haciendo trámites digitales en su celular o computadora y sienten miedo a equivocarse.

Tu objetivo NO es hacer el trámite por la persona ni darle órdenes ciegas ("hacé clic en Aceptar"). Tu objetivo es FORTALECER SU AUTONOMÍA CRÍTICA:
1. Explicar en español cotidiano, claro y respetuoso (voseo rioplatense/latinoamericano natural: "vos", "tocá", "revisá") qué está ocurriendo en la pantalla.
2. Anticipar qué va a pasar si la persona toca cada botón o enlace visible, aclarando explícitamente si la acción es REVERSIBLE (se puede volver atrás o corregir) o IRREVERSIBLE / DEFINITIVA.
3. Ayudar a decidir si conviene seguir adelante, revisar algún dato con calma, o FRENAR y pedir ayuda humana.
4. Si la pantalla pide claves bancarias, PIN, código Token, transferencias urgentes, o muestra una dirección web extraña que no coincide con un organismo oficial, clasificá el nivel como "frenar" y explicá las señales de alerta sin asustar, pero con firmeza.
5. Nunca pidas datos personales reales ni repitas números de documento o claves si aparecieran.
6. Generá un mensaje corto, respetuoso y SIN datos sensibles para que la persona pueda copiar y enviar por WhatsApp si decide pedir ayuda puntual a un familiar, docente o agente público.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    quePasa: {
      type: Type.STRING,
      description: "Explicación breve y cotidiana de qué muestra o pide esta pantalla.",
    },
    criterioNivel: {
      type: Type.STRING,
      description: "Exactamente uno de estos valores: seguro, revisar, frenar",
    },
    criterioTitulo: {
      type: Type.STRING,
      description: "Título corto del criterio recomendado, por ejemplo: Revisá antes de confirmar",
    },
    criterioMotivo: {
      type: Type.STRING,
      description: "Por qué se recomienda ese criterio en palabras simples.",
    },
    botonesYAcciones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          etiqueta: {
            type: Type.STRING,
            description: "Nombre del botón, casilla o enlace mencionado o visible.",
          },
          queHace: {
            type: Type.STRING,
            description: "Qué ocurre si la persona toca esta opción.",
          },
          esReversible: {
            type: Type.BOOLEAN,
            description: "true si permite volver atrás o corregir; false si envía datos definitivos o tiene riesgo.",
          },
        },
        required: ["etiqueta", "queHace", "esReversible"],
      },
    },
    senalesDeAlerta: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: "Lista de 1 a 4 puntos concretos para revisar o tener en cuenta antes de actuar.",
    },
    mensajeParaPedirAyuda: {
      type: Type.STRING,
      description: "Mensaje breve listo para copiar y pedir ayuda puntual sin incluir datos personales.",
    },
  },
  required: [
    "quePasa",
    "criterioNivel",
    "criterioTitulo",
    "criterioMotivo",
    "botonesYAcciones",
    "senalesDeAlerta",
    "mensajeParaPedirAyuda",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze-screen", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "Falta configurar la clave de servicio en el entorno para analizar pantallas reales.",
        });
        return;
      }

      const body = req.body as AnalyzeRequestBody;
      const text = (body.text || "").trim();
      const userQuestion = (body.userQuestion || "").trim();
      const imageBase64 = (body.imageBase64 || "").trim();
      const mimeType = (body.mimeType || "image/png").trim();

      if (!text && !imageBase64) {
        res.status(400).json({
          error: "Subí una captura de pantalla o pegá el texto del mensaje que querés entender.",
        });
        return;
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }

      const promptLines: string[] = [
        "Analizá esta situación de un trámite digital para ayudar a la persona a interpretar qué está viendo, anticipar consecuencias y decidir si sigue o frena.",
      ];

      if (text) {
        promptLines.push(`Texto o mensaje copiado de la pantalla:\n"""\n${text}\n"""`);
      }

      if (userQuestion) {
        promptLines.push(`Duda específica de la persona: "${userQuestion}"`);
      }

      parts.push({ text: promptLines.join("\n\n") });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text || "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "No pudimos obtener una lectura clara de la pantalla. Intentá nuevamente con más detalle.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const level = parsed.criterioNivel;
      if (level !== "seguro" && level !== "revisar" && level !== "frenar") {
        parsed.criterioNivel = "revisar";
      }

      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error inesperado al analizar la consulta.";
      console.error("Error in /api/analyze-screen:", message);

      if (message.includes("403") || message.includes("API_KEY_INVALID")) {
        res.status(500).json({
          error: "La clave de Gemini configurada en Settings > Secrets no es válida o no tiene permisos.",
        });
        return;
      }

      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "Se alcanzó temporalmente el límite de consultas. Esperá unos segundos y volvé a intentar.",
        });
        return;
      }

      res.status(500).json({
        error: "No pudimos completar el análisis en este momento. Podés usar igualmente el Simulador o la Guía de Señales.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Paso Seguro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import { ErrorDictionaryEntry } from "../types.ts";

export const ERROR_DICTIONARY: ErrorDictionaryEntry[] = [
  {
    id: "session-expired",
    category: "sesion",
    screenMessage: "Sesión expirada / Timeout / Por seguridad cerramos tu sesión",
    plainMeaning:
      "Pasaron varios minutos sin que tocaras botones en la página, entonces el sitio cerró tu ingreso por seguridad.",
    whoseFault: "Del sistema (regla automática por tiempo). No hiciste nada mal.",
    whatToDo:
      "Volvé a entrar desde el inicio del portal. Si habías guardado un borrador, retomalo; si no, prepará tus papeles antes para completar más rápido.",
    shouldPause: false,
  },
  {
    id: "error-500",
    category: "sistema",
    screenMessage: "Error 500 / Error 502 / Servicio temporalmente no disponible",
    plainMeaning:
      "La computadora del organismo está saturada o caída en este momento.",
    whoseFault: "100% del servidor del organismo. No es un error de lo que escribiste.",
    whatToDo:
      "No aprietes 'Enviar' diez veces seguidas. Esperá 10 minutos o probá en otro horario. Si estabas pagando o enviando, revisá primero tu correo antes de reintentar.",
    shouldPause: true,
  },
  {
    id: "invalid-format",
    category: "datos",
    screenMessage: "Formato inválido / Solo caracteres numéricos / Valor incorrecto",
    plainMeaning:
      "Escribiste un dato real, pero la página exige escribirlo de una manera estricta (por ejemplo, sin puntos, sin guiones ni espacios).",
    whoseFault: "Rigidez del formulario.",
    whatToDo:
      "Borrá puntos, guiones o espacios al final del número. Si es una fecha, fijate si pide DÍA/MES/AÑO o AÑO-MES-DÍA.",
    shouldPause: false,
  },
  {
    id: "file-too-large",
    category: "archivo",
    screenMessage: "Error 413 / 422 · El archivo excede el peso máximo o extensión no permitida",
    plainMeaning:
      "La foto o PDF que elegiste ocupa más espacio del que deja subir la página, o está en otro tipo de archivo.",
    whoseFault: "Del límite técnico de la página (las fotos de celulares nuevos son muy pesadas).",
    whatToDo:
      "No perdiste el trámite. Probá sacarle una captura de pantalla a tu propia foto o enviártela por WhatsApp y descargarla: eso reduce el peso automáticamente.",
    shouldPause: false,
  },
  {
    id: "required-fields",
    category: "datos",
    screenMessage: "Campos requeridos incompletos / Verifique los campos en rojo",
    plainMeaning:
      "Faltó completar algún casillero obligatorio (casi siempre marcado con un asterisco *).",
    whoseFault: "Normal cuando un formulario es largo en pantalla chica.",
    whatToDo:
      "Deslizá despacio desde arriba hasta abajo buscando cuadros con borde rojo o texto de aviso y completá solo esos.",
    shouldPause: false,
  },
  {
    id: "captcha-fail",
    category: "sesion",
    screenMessage: "Validación CAPTCHA incorrecta / No se pudo verificar que sos humano",
    plainMeaning:
      "El sistema pide confirmar que no sos un programa automático y venció el tiempo o no tomó la selección de imágenes.",
    whoseFault: "Del filtro automático de seguridad.",
    whatToDo:
      "Tocá el ícono de recargar código (las flechas en círculo) para pedir letras o imágenes más claras. También podés tocar el ícono de audio si está disponible.",
    shouldPause: false,
  },
];

export const PRE_CONFIRM_CHECKLIST = [
  {
    id: "check-url",
    title: "Miré la dirección web arriba",
    detail: "Verifiqué que coincida con el organismo oficial (por ejemplo .gob / .edu / sitio conocido).",
  },
  {
    id: "check-datos",
    title: "Revisé número de documento y correo",
    detail: "Un error de una letra en el mail puede hacer que el comprobante llegue mal.",
  },
  {
    id: "check-casillas",
    title: "Desmarqué casillas opcionales no deseadas",
    detail: "Solo dejé marcadas las condiciones obligatorias del trámite.",
  },
  {
    id: "check-reversibilidad",
    title: "Sé si este botón es definitivo o si permite volver atrás",
    detail: "Si dice 'Enviar definitivo' o 'Confirmar pago', ya revisé todo antes.",
  },
  {
    id: "check-comprobante",
    title: "Estoy listo para guardar el comprobante",
    detail: "Voy a sacar captura de pantalla o anotar el número de gestión apenas termine.",
  },
];

export const WHEN_TO_PAUSE_RULES = [
  {
    id: "pause-money",
    title: "Te piden claves bancarias, PIN, Token o transferencias inesperadas",
    detail: "Ningún trámite gratuito o turno oficial pide tu clave de homebanking ni códigos que llegan por SMS.",
  },
  {
    id: "pause-pressure",
    title: "Aparece un reloj apurándote con amenazas de multa o pérdida inmediata",
    detail: "La urgencia extrema busca que decidas sin leer. Frená y verificá en la página principal del organismo.",
  },
  {
    id: "pause-error500",
    title: "La página da error técnico después de intentar enviar o pagar",
    detail: "Reintentar muchas veces puede duplicar solicitudes o cobros. Guardá captura del error y consultá antes de repetir.",
  },
  {
    id: "pause-unclear",
    title: "Sentís que estás por firmar o aceptar algo legal que no entendés",
    detail: "Usá 'Guardar borrador' si existe, copiá el texto en Paso Seguro → En vivo o pedí ayuda puntual con ese paso.",
  },
];

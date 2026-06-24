# ⚡ Analista de Intención IA - Chrome Extension

Una extensión premium de Google Chrome diseñada bajo una estética **luxury minimalist (Rich Black & Caribbean Green)** que extrae el texto de cualquier página web o correo electrónico (Gmail) para analizar de forma crítica la intención real del emisor y ofrecer un resumen ejecutivo sin rodeos utilizando IA de alta velocidad.

![Vista previa del Analista IA](screenshot.png)

## 🚀 Características Clave

- 🧠 **Detección de Intención Crítica:** Identifica dobles intenciones, urgencias corporativas falsas o tonos persuasivos ocultos tras el texto.
- 📉 **Resumen al Grano:** Condensa correos kilométricos en un bloque fluido y coloquial de 4-5 líneas legibles.
- 📍 **Puntos Clave Estéticos:** Extrae las 5 acciones prioritarias formateadas con separadores de alta fidelidad (`—`).
- 🎛️ **Interfaz Avanzada (UI/UX):** Panel flotante inyectado dinámicamente con aislamiento de estilos CSS (anti-interferencias), comportamiento de arrastre (*drag*) y redimensión adaptativa nativa (*resize*).

## 🛠️ Stack Tecnológico

- **Frontend / UI:** HTML5, CSS3 (Flexbox nativo, Pseudo-elementos, Variables CSS).
- **Lógica de Extensión:** JavaScript Vanilla (Chrome Extensions API V3, Asynchronous Fetch, Storage API).
- **Motor de IA:** API de Groq Cloud conectado al modelo de código abierto de Meta: `llama-3.3-70b-versatile` (con salida estructurada forzada vía `json_object`).

## 💻 Instalación Local (Modo Desarrollador)

Para probar la extensión localmente o revisar el funcionamiento del código en tu máquina, sigue estos pasos:

1. **Descarga el proyecto:** Clona este repositorio o descarga el archivo `.zip` en tu ordenador.
2. **Accede a las Extensiones:** Abre Google Chrome e introduce `chrome://extensions/` en la barra de direcciones.
3. **Activa el Modo Desarrollador:** Enciende el interruptor superior derecho llamado **"Modo de desarrollador"**.
4. **Carga la extensión:** Haz clic en el botón superior izquierdo **"Cargar descomprimida"** y selecciona la carpeta raíz del proyecto (donde se encuentra el archivo `manifest.json`).
5. **Configura tu API Key:** Consigue una clave gratuita en [Groq Cloud Console](https://console.groq.com/), pégala en el popup de la extensión y empieza a analizar tus correos.
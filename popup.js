// Al abrir el menú de la extensión, cargamos la API Key de Groq guardada
document.addEventListener("DOMContentLoaded", async () => {
    const datos = await chrome.storage.local.get("groqKey");
    if (datos.groqKey) {
        document.getElementById("apiKey").value = datos.groqKey;
    }
});

document.getElementById("btnAnalizar").addEventListener("click", async () => {
    const boton = document.getElementById("btnAnalizar");
    const claveInput = document.getElementById("apiKey").value.trim();

    if (!claveInput) {
        alert("Por favor, introduce tu Groq API Key primero.");
        return;
    }

    // Guardamos la clave de forma segura en el almacenamiento local de Chrome
    await chrome.storage.local.set({ "groqKey": claveInput });
    
    boton.innerText = "Analizando texto...";
    boton.style.backgroundColor = "#03624C"; 

    // 1. Capturamos la pestaña activa con control de seguridad
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.body.innerText 
    }, async (resultado) => {
        
        // Blindaje contra páginas internas restringidas de Chrome
        if (!resultado || !resultado[0]) {
            alert("Aviso de seguridad:\nChrome prohíbe ejecutar extensiones en páginas internas (chrome://) o pestañas vacías.\n\n¡Abre tu Gmail o cualquier web real para probar!");
            boton.innerText = "Analizar con IA";
            boton.style.backgroundColor = "#00DF81";
            return;
        }

        const textoWeb = resultado[0].result.substring(0, 4000);

        try {
            const url = "https://api.groq.com/openai/v1/chat/completions";
            
            // Ajustamos el prompt exigiendo explícitamente el tono coloquial y fluido que buscas
            const promptInstrucciones = `
                Analiza el siguiente texto de forma crítica. Es obligatorio que respondas EXCLUSIVAMENTE con un objeto JSON válido, sin usar marcas de bloque markdown (\`\`\`json).
                El texto de los apartados "resumen" e "intencion" debe ser extenso (de unas 4 o 5 líneas completas), redactado con un lenguaje muy coloquial, fluido, humano y directo al grano, evitando frases cortas automáticas o robóticas.
                
                Formato exacto del JSON:
                {
                  "resumen": "Tu resumen fluido, extenso y coloquial en español aquí.",
                  "intencion": "Tu análisis profundo de la intención real, extenso y coloquial en español aquí.",
                  "puntos": [
                    "Punto clave 1 (máximo 15 palabras)",
                    "Punto clave 2",
                    "Punto clave 3",
                    "Punto clave 4",
                    "Punto clave 5"
                  ]
                }
                Texto: ${textoWeb}
            `;

            const respuesta = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${claveInput}`
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [{ role: "user", content: promptInstrucciones }],
                    response_format: { type: "json_object" }
                })
            });

            const datosIA = await respuesta.json();
            
            // Blindaje contra errores de cuota o claves inválidas de la API
            if (datosIA.error) {
                alert(`Error en los servidores de IA: ${datosIA.error.message}`);
                return;
            }

            // Blindaje contra respuestas vacías o corruptas
            if (!datosIA.choices || !datosIA.choices[0] || !datosIA.choices[0].message) {
                alert("La IA no ha devuelto una estructura comprensible. Inténtalo de nuevo.");
                return;
            }

            const textoJSON = datosIA.choices[0].message.content.trim();
            const resultadoFinal = JSON.parse(textoJSON);

            // 2. Inyección del panel premium adaptativo en la página activa
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                args: [resultadoFinal], 
                func: (datos) => {
                    const panelAntiguo = document.getElementById("panel-ia-flotante");
                    if (panelAntiguo) panelAntiguo.remove();

                    const panel = document.createElement("div");
                    panel.id = "panel-ia-flotante";
                    
                    panel.style.position = "fixed";
                    panel.style.top = "40px"; 
                    panel.style.right = "30px";
                    panel.style.width = "520px"; // Un pelín más ancho para que los textos largos se lean de locos
                    panel.style.height = "max-content"; 
                    panel.style.maxHeight = "calc(100vh - 80px)"; 
                    panel.style.display = "flex";
                    panel.style.flexDirection = "column";
                    panel.style.overflow = "hidden";
                    panel.style.resize = "both";
                    
                    panel.style.backgroundColor = "#0D0F11"; // Rich Black
                    panel.style.border = "1px solid #032221"; 
                    panel.style.borderRadius = "10px";
                    panel.style.boxShadow = "0 16px 48px rgba(0,0,0,0.8)";
                    panel.style.zIndex = "9999999";
                    panel.style.fontFamily = "'Segoe UI', system-ui, -apple-system, sans-serif";

                    const antiInterferencias = document.createElement("style");
                    antiInterferencias.innerHTML = `
                        #panel-ia-flotante ul, #panel-ia-flotante li { list-style: none !important; margin: 0 !important; }
                        #panel-ia-flotante li::before, #panel-ia-flotante li::after { content: none !important; display: none !important; }
                    `;
                    panel.appendChild(antiInterferencias);

                    const header = document.createElement("div");
                    header.style.padding = "20px 24px";
                    header.style.backgroundColor = "#032221"; // Dark Green
                    header.style.borderBottom = "1px solid #0D0F11";
                    header.style.cursor = "move";
                    header.style.display = "flex";
                    header.style.justifyContent = "space-between";
                    header.style.alignItems = "center";
                    header.style.userSelect = "none";
                    header.innerHTML = `<span style="color: #00DF81; font-weight: 700; font-size: 21px; letter-spacing: 1.2px;">ANALISTA INTENCIÓN IA</span>`;

                    const cerrar = document.createElement("span");
                    cerrar.innerText = "✕";
                    cerrar.style.cursor = "pointer";
                    cerrar.style.color = "#2CC295";
                    cerrar.style.fontSize = "18px";
                    cerrar.onclick = () => panel.remove();
                    header.appendChild(cerrar);

                    const cuerpo = document.createElement("div");
                    cuerpo.style.padding = "28px 24px";
                    cuerpo.style.flex = "1";
                    cuerpo.style.overflowY = "auto";
                    cuerpo.style.display = "flex";
                    cuerpo.style.flexDirection = "column";
                    cuerpo.style.gap = "32px"; 
                    
                    const listaPuntos = (datos.puntos && Array.isArray(datos.puntos)) ? datos.puntos : [];
                    const itemsLista = listaPuntos.map(punto => `
                        <li style="display: flex; align-items: flex-start; gap: 12px; color: #F1F7F6; font-size: 18px; line-height: 1.5; font-weight: 300;">
                            <span style="color: #00DF81; font-weight: 700; user-select: none;">—</span>
                            <span>${punto}</span>
                        </li>
                    `).join("");

                    // Textos simulados por defecto si falla el parseo, ahora más largos y coloquiales
                    const resumenPorDefecto = "Aquí vas a tener el resumen limpio de lo que te acaban de enviar, directo al meollo del asunto para que no pierdas ni un segundo de tu tiempo. Olvídate de tragarte correos interminables llenos de paja corporativa o rodeos innecesarios; la IA te lo sintetiza todo con un lenguaje súper natural y directo. Así sabrás de qué va la movida nada más abrir la extensión, permitiéndote decidir si respondes al momento o pasas olímpicamente hasta mañana.";
                    const intencionPorDefecto = "Aquí destapamos lo que el emisor realmente quiere conseguir, leyendo entre líneas para que no te la cuelen con palabras bonitas o urgencias falsas. A veces te camuflan una exigencia pesada con un tono súper amable o te meten prisa de forma sutil para que cedas a la presión sin darte cuenta. El sistema analiza el trasfondo real del mensaje para que vayas siempre un paso por delante y sepas si te venden humo o si hay un marrón oculto.";

                    cuerpo.innerHTML = `
                        <div>
                            <div style="display: inline-block; background-color: #00DF81; color: #0D0F11; padding: 6px 12px; border-radius: 4px; font-size: 21px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 14px; user-select: none;">RESUMEN AL GRANO</div>
                            <p style="margin: 0; color: #F1F7F6; font-size: 18px; line-height: 1.6; font-weight: 300; letter-spacing: 0.2px;">${datos.resumen || resumenPorDefecto}</p>
                        </div>
                        <div>
                            <div style="display: inline-block; background-color: #2CC295; color: #0D0F11; padding: 6px 12px; border-radius: 4px; font-size: 21px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 14px; user-select: none;">INTENCIÓN DETECTADA</div>
                            <p style="margin: 0; color: #F1F7F6; font-size: 18px; line-height: 1.6; font-weight: 300; letter-spacing: 0.2px;">${datos.intencion || intencionPorDefecto}</p>
                        </div>
                        <div>
                            <div style="display: inline-block; background-color: #17876D; color: #F1F7F6; padding: 6px 12px; border-radius: 4px; font-size: 21px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 16px; user-select: none;">PUNTOS CLAVE</div>
                            <ul style="margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px;">${itemsLista}</ul>
                        </div>
                    `;

                    panel.appendChild(header);
                    panel.appendChild(cuerpo);
                    document.body.appendChild(panel);

                    // Lógica de arrastre suave
                    let arrastrando = false; let xRelativa = 0; let yRelativa = 0;
                    header.addEventListener("mousedown", (e) => {
                        if (e.target !== header && e.target.parentNode !== header) return;
                        arrastrando = true; xRelativa = e.clientX - panel.offsetLeft; yRelativa = e.clientY - panel.offsetTop;
                    });
                    document.addEventListener("mousemove", (e) => {
                        if (!arrastrando) return; panel.style.left = (e.clientX - xRelativa) + "px"; panel.style.top = (e.clientY - yRelativa) + "px"; panel.style.right = "auto";
                    });
                    document.addEventListener("mouseup", () => { arrastrando = false; });
                }
            });

        } catch (error) {
            console.error(error);
            alert("Error crítico de parseo en el motor de la extensión. El texto analizado no cumple el formato comercial.");
        } finally {
            boton.innerText = "Analizar con IA";
            boton.style.backgroundColor = "#00DF81"; 
        }
    });
});
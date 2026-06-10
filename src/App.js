import React, { useState } from "react";

const BRAND = {
blue: "#4A9BB5", green: "#7DC242", orange: "#F5A623",
dark: "#1a2e38", light: "#f0f8fb", gray: "#6b7c85", border: "#d0e8f0",
};

const TOOLS = [
{
key: "offer", icon: "🔥", label: "Oferta Irresistible", color: BRAND.orange,
description: "Crea una oferta especial para reactivar leads fríos o atraer nuevos clientes.",
fields: [
{ key: "situation", label: "¿Para quién es la oferta?", placeholder: "Ej: leads que llevan +30 días sin responder..." },
{ key: "goal", label: "¿Qué quieres lograr?", placeholder: "Ej: convertirlos en clientes antes del fin de semana..." },
{ key: "extra", label: "¿Algo que NO quieres? (opcional)", placeholder: "Ej: no quiero dar descuento en precio..." },
],
system: `Eres el consultor de marketing de Mario, dueño de Clean Paws Squad (poop scooping, Tampa FL). Crea ofertas irresistibles. Gancho: primera limpieza gratis. Sin contratos. Precio en framing mensual. Inglés, tono amigable.`,
buildUser: (f) => `Crea una oferta irresistible.\nSituación: ${f.situation||"—"}\nObjetivo: ${f.goal||"—"}\nRestricciones: ${f.extra||"ninguna"}\n\nIncluye: 1) La oferta exacta, 2) Mensaje SMS listo para enviar, 3) Por qué va a funcionar (1 línea).`
},
{
key: "content", icon: "📸", label: "Post para Redes", color: BRAND.blue,
description: "Caption listo para Instagram y Facebook con idea visual incluida.",
fields: [
{ key: "topic", label: "¿De qué quieres hablar?", placeholder: "Ej: antes y después, por qué nos eligen..." },
{ key: "tone", label: "¿Qué tono quieres?", placeholder: "Ej: educativo, gracioso, emotivo..." },
{ key: "cta", label: "¿Qué quieres que haga la gente?", placeholder: "Ej: que nos escriban, que pidan un quote..." },
],
system: `Eres el consultor de marketing de Mario de Clean Paws Squad (poop scooping, Tampa FL). Crea posts para redes sociales. Marca auténtica, mascota dachshund. Inglés.`,
buildUser: (f) => `Crea un post para Instagram/Facebook.\nTema: ${f.topic||"—"}\nTono: ${f.tone||"amigable"}\nCTA: ${f.cta||"—"}\n\nIncluye: 1) CAPTION listo para copiar/pegar, 2) IMAGEN SUGERIDA: qué mostrar, 3) HASHTAGS: 5-8 relevantes para Tampa y mascotas.`
},
{
key: "script", icon: "💬", label: "Script de Ventas", color: "#9b59b6",
description: "Exactamente qué decir cuando un lead pregunta el precio u objeta.",
fields: [
{ key: "objection", label: "¿Cuál es la situación o la objeción?", placeholder: "Ej: dijeron que es muy caro, no respondieron..." },
{ key: "context", label: "¿Qué sabes de este lead?", placeholder: "Ej: tiene 2 perros, vive en Wesley Chapel..." },
],
system: `Eres el consultor de ventas de Mario de Clean Paws Squad (Tampa FL). Crea scripts de ventas concisos. Precio en framing mensual. Primera limpieza gratis. Inglés, tono amigable.`,
buildUser: (f) => `Crea un script de ventas.\nSituación: ${f.objection||"—"}\nContexto: ${f.context||"—"}\n\nIncluye: 1) MENSAJE PRINCIPAL: texto exacto, 2) SEGUIMIENTO a las 48h si no responde, 3) TÁCTICA: por qué funciona (1-2 líneas).`
},
{
key: "reactivate", icon: "⚡", label: "Reactivar Lead Frío", color: "#e74c3c",
description: "Estrategia completa para leads que llevan semanas o meses sin responder.",
fields: [
{ key: "name", label: "Nombre del lead", placeholder: "Ej: Jorge, Janet..." },
{ key: "days", label: "¿Cuántos días sin responder?", placeholder: "Ej: 30 días, 2 meses..." },
{ key: "history", label: "¿Qué se habló antes? (opcional)", placeholder: "Ej: pidió info, dijo que lo pensaba..." },
],
system: `Eres el consultor de marketing de Mario de Clean Paws Squad (Tampa FL). Crea estrategias para reactivar leads fríos. Primera limpieza gratis. Inglés, tono cálido y directo.`,
buildUser: (f) => `Estrategia para reactivar lead frío.\nNombre: ${f.name||"—"}\nDías sin responder: ${f.days||"—"}\nHistorial: ${f.history||"sin historial"}\n\nIncluye: 1) ANÁLISIS: por qué no ha respondido, 2) OFERTA ESPECIAL para este caso, 3) MENSAJE 1 hoy: texto exacto, 4) MENSAJE 2 en 3 días: texto exacto, 5) DECISIÓN FINAL: cuándo marcarlo como perdido.`
},
];

export default function App() {
const [activeTool, setActiveTool] = useState(null);
const [inputs, setInputs] = useState({});
const [result, setResult] = useState("");
const [loading, setLoading] = useState(false);
const [copied, setCopied] = useState(false);
const [apiKey, setApiKey] = useState(() => localStorage.getItem("cps_apikey") || "");
const [showKeyInput, setShowKeyInput] = useState(false);

const tool = TOOLS.find(t => t.key === activeTool);

const handleGenerate = async () => {
if (!apiKey) { setShowKeyInput(true); return; }
setLoading(true); setResult("");
try {
const res = await fetch("https://api.anthropic.com/v1/messages", {
method: "POST",
headers: {
"content-type": "application/json",
"x-api-key": apiKey,
"anthropic-version": "2023-06-01",
"anthropic-dangerous-direct-browser-access": "true",
},
body: JSON.stringify({
model: "claude-3-5-sonnet-20241022",
max_tokens: 1000,
system: tool.system,
messages: [{ role: "user", content: tool.buildUser(inputs) }],
}),
});
const data = await res.json();
if (data.error) throw new Error(data.error.message);
setResult(data.content?.find(b => b.type === "text")?.text || "");
} catch (e) { setResult("Error: " + e.message); }
setLoading(false);
};

const handleCopy = () => { navigator.clipboard?.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

if (showKeyInput) {
return (
<div style={{ fontFamily: "'Inter', sans-serif", background: BRAND.light, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
<div style={{ background: "white", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "360px", border: `1px solid ${BRAND.border}` }}>
<div style={{ fontSize: "24px", textAlign: "center", marginBottom: "12px" }}>🔑</div>
<div style={{ fontWeight: 700, fontSize: "16px", color: BRAND.dark, marginBottom: "8px", textAlign: "center" }}>API Key de Anthropic</div>
<div style={{ fontSize: "12px", color: BRAND.gray, marginBottom: "16px", lineHeight: "1.6", textAlign: "center" }}>
Obtenla en console.anthropic.com.
</div>
<input value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-ant-..." type="password"
style={{ width: "100%", padding: "10px 12px", border: `1.5px solid ${BRAND.border}`, borderRadius: "8px",
fontSize: "13px", outline: "none", boxSizing: "border-box", marginBottom: "12px", fontFamily: "monospace" }} />
<button onClick={() => { localStorage.setItem("cps_apikey", apiKey); if (apiKey.startsWith("sk-")) setShowKeyInput(false); }}
style={{ width: "100%", background: BRAND.blue, color: "white", border: "none", borderRadius: "10px", padding: "12px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
Guardar y continuar
</button>
<button onClick={() => setShowKeyInput(false)}
style={{ width: "100%", background: "none", border: "none", color: BRAND.gray, fontSize: "12px", marginTop: "8px", cursor: "pointer" }}>
Cancelar
</button>
</div>
</div>
);
}

if (activeTool && tool) {
return (
<div style={{ fontFamily: "'Inter', sans-serif", background: BRAND.light, minHeight: "100vh", paddingBottom: "30px" }}>
<div style={{ background: BRAND.dark, padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
<button onClick={() => { setActiveTool(null); setInputs({}); setResult(""); }}
style={{ background: "none", border: "1.5px solid rgba(255,255,255,0.3)", borderRadius: "8px", padding: "5px 10px", cursor: "pointer", color: "white", fontSize: "12px" }}>
← Volver
</button>
<div style={{ flex: 1 }}>
<div style={{ color: "white", fontWeight: 700, fontSize: "15px" }}>{tool.icon} {tool.label}</div>
<div style={{ fontSize: "11px", color: BRAND.blue }}>{tool.description}</div>
</div>
<button onClick={() => setShowKeyInput(true)}
style={{ background: apiKey ? BRAND.green + "30" : BRAND.orange + "30", border: "none", borderRadius: "20px",
padding: "4px 10px", color: apiKey ? BRAND.green : BRAND.orange, fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>
{apiKey ? "✓ API" : "⚠ Key"}
</button>
</div>

<div style={{ padding: "16px" }}>
{!result && (
<div style={{ background: "white", borderRadius: "12px", padding: "16px", marginBottom: "14px", border: `1px solid ${BRAND.border}` }}>
{tool.fields.map(f => (
<div key={f.key} style={{ marginBottom: "14px" }}>
<div style={{ fontSize: "11px", fontWeight: 700, color: BRAND.gray, marginBottom: "6px" }}>{f.label.toUpperCase()}</div>
<textarea value={inputs[f.key] || ""} onChange={e => setInputs(prev => ({ ...prev, [f.key]: e.target.value }))}
placeholder={f.placeholder} rows={2}
style={{ width: "100%", border: `1.5px solid ${BRAND.border}`, borderRadius: "8px",
padding: "10px", fontSize: "13px", resize: "none", outline: "none",
boxSizing: "border-box", fontFamily: "inherit", color: BRAND.dark }} />
</div>
))}
<button onClick={handleGenerate} disabled={loading}
style={{ background: loading ? BRAND.gray : tool.color, color: "white", border: "none",
borderRadius: "10px", padding: "13px", fontSize: "15px", fontWeight: 700,
cursor: loading ? "default" : "pointer", width: "100%" }}>
{loading ? "Generando... 🐾" : `✨ Generar ${tool.label}`}
</button>
</div>
)}

{result && (
<div>
<div style={{ background: "white", borderRadius: "12px", padding: "16px", border: `1px solid ${BRAND.border}`, marginBottom: "12px" }}>
<div style={{ fontSize: "10px", color: BRAND.gray, marginBottom: "10px", fontWeight: 700 }}>RESULTADO</div>
<div style={{ fontSize: "13px", color: BRAND.dark, lineHeight: "1.7", whiteSpace: "pre-wrap" }}>{result}</div>
</div>
<div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
<button onClick={handleCopy}
style={{ flex: 1, background: copied ? BRAND.green : "white", color: copied ? "white" : BRAND.dark,
border: `1.5px solid ${copied ? BRAND.green : BRAND.border}`, borderRadius: "10px",
padding: "11px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
{copied ? "✓ Copiado" : "📋 Copiar"}
</button>
<button onClick={() => { setResult(""); setInputs({}); }}
style={{ flex: 1, background: tool.color, color: "white", border: "none",
borderRadius: "10px", padding: "11px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
🔄 Generar otro
</button>
</div>
</div>
)}
</div>
</div>
);
}

return (
<div style={{ fontFamily: "'Inter', sans-serif", background: BRAND.light, minHeight: "100vh" }}>
<div style={{ background: BRAND.dark, padding: "20px 16px 18px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
<span style={{ fontSize: "24px" }}>🐾</span>
<div style={{ flex: 1 }}>
<div style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>Clean Paws Squad</div>
<div style={{ color: BRAND.orange, fontSize: "12px", fontWeight: 600 }}>Agente de Marketing</div>
</div>
<button onClick={() => setShowKeyInput(true)}
style={{ background: apiKey ? BRAND.green + "30" : BRAND.orange + "30", border: "none", borderRadius: "20px",
padding: "4px 10px", color: apiKey ? BRAND.green : BRAND.orange, fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>
{apiKey ? "✓ API" : "⚠ API Key"}
</button>
</div>
<div style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", marginTop: "6px" }}>
Tu consultor personal. Llena los datos y te da el texto listo. 🐾
</div>
</div>

<div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
{TOOLS.map(t => (
<button key={t.key} onClick={() => { setActiveTool(t.key); setInputs({}); setResult(""); setCopied(false); }}
style={{ background: "white", borderRadius: "14px", padding: "16px", cursor: "pointer",
border: `1.5px solid ${BRAND.border}`, textAlign: "left", width: "100%",
display: "flex", alignItems: "center", gap: "14px", boxShadow: "0 2px 6px rgba(0,0,0,0.05)" }}>
<div style={{ width: "46px", height: "46px", borderRadius: "12px", background: t.color + "18",
display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
{t.icon}
</div>
<div style={{ flex: 1 }}>
<div style={{ fontWeight: 700, fontSize: "14px", color: BRAND.dark, marginBottom: "3px" }}>{t.label}</div>
<div style={{ fontSize: "12px", color: BRAND.gray, lineHeight: "1.4" }}>{t.description}</div>
</div>
<div style={{ color: t.color, fontSize: "18px", flexShrink: 0 }}>→</div>
</button>
))}
</div>
</div>
);
}


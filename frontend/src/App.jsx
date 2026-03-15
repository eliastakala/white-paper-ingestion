import { useState } from "react"

const SECTION_META = {
  summary: { label: "Summary", accent: "#1D9E75" },
  key_arguments: { label: "Key arguments", accent: "#378ADD" },
  main_concepts: { label: "Main concepts", accent: "#7F77DD" },
  interesting_findings: { label: "Interesting findings", accent: "#D85A30" },
  methodology: { label: "Methodology", accent: "#888780" },
  limitations: { label: "Limitations", accent: "#BA7517" },
}

function InsightCard({ sectionKey, value }) {
  const meta = SECTION_META[sectionKey]
  const isArray = Array.isArray(value)
  return (
    <div style={{
      background: "var(--color-background-primary)",
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: "var(--border-radius-lg)",
      borderTop: `2px solid ${meta.accent}`,
      padding: "1.25rem",
    }}>
      <p style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-secondary)", margin: "0 0 0.75rem" }}>
        {meta.label}
      </p>
      {isArray ? (
        <ul style={{ margin: 0, padding: "0 0 0 1rem", display: "flex", flexDirection: "column", gap: 8 }}>
          {value.map((item, i) => (
            <li key={i} style={{ fontSize: 14, lineHeight: 1.6, color: "var(--color-text-primary)" }}>{item}</li>
          ))}
        </ul>
      ) : (
        <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--color-text-primary)", margin: 0 }}>{value}</p>
      )}
    </div>
  )
}

export default function App() {
  const [file, setFile] = useState(null)
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleAnalyze() {
    if (!file) return
    setLoading(true)
    setError(null)
    setInsights(null)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch(`${import.meta.env.VITE_API_URL}/analyze`, { method: "POST", body: formData })
      if (!res.ok) throw new Error("Analysis failed")
      const data = await res.json()
      setInsights(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "3rem 1.5rem", fontFamily: "var(--font-sans)" }}>
      <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 0.25rem", color: "var(--color-text-primary)" }}>
        Paper insights
      </h1>
      <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "0 0 2rem" }}>
        Upload a PDF to extract structured insights
      </p>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: "2rem" }}>
        <input
          type="file"
          accept=".pdf"
          onChange={e => setFile(e.target.files[0])}
          style={{ fontSize: 14, color: "var(--color-text-primary)", flex: 1 }}
        />
        <button
          onClick={handleAnalyze}
          disabled={!file || loading}
          style={{
            padding: "8px 20px",
            fontSize: 14,
            borderRadius: "var(--border-radius-md)",
            border: "0.5px solid var(--color-border-secondary)",
            background: "var(--color-background-primary)",
            color: "var(--color-text-primary)",
            cursor: file && !loading ? "pointer" : "not-allowed",
            opacity: !file || loading ? 0.5 : 1,
            whiteSpace: "nowrap"
          }}
        >
          {loading ? "Analyzing…" : "Analyze"}
        </button>
      </div>

      {error && (
        <p style={{ fontSize: 14, color: "var(--color-text-danger)", marginBottom: "1rem" }}>{error}</p>
      )}

      {insights && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          {Object.entries(insights)
            .filter(([, v]) => v && (Array.isArray(v) ? v.length > 0 : true))
            .map(([key, value]) => (
              <InsightCard key={key} sectionKey={key} value={value} />
            ))}
        </div>
      )}
    </div>
  )
}
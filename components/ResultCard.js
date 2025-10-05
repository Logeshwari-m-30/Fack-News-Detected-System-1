export default function ResultCard({ data }) {
  const { simpleLabel, checks, aiVerdict } = data;
  const classMap = {
    "Likely Real": "good",
    "Possibly Misleading": "warn",
    "Likely Fake": "bad"
  };
  const cls = classMap[simpleLabel] || "warn";
  return (
    <section className={`result-card ${cls}`}>
      <h2>Result: {simpleLabel}</h2>
      <div className="explain">
        <h3>Heuristic checks</h3>
        <ul>
          {checks.map(c => (
            <li key={c.id}>{c.ok ? "✅" : "⚠️"} {c.reason}</li>
          ))}
        </ul>
        {aiVerdict && (
          <>
            <h3>AI Explanation (OpenAI)</h3>
            <pre className="ai">{aiVerdict}</pre>
          </>
        )}
      </div>
    </section>
  );
}

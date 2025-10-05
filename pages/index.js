import { useState } from "react";
import Header from "../components/Header";
import ResultCard from "../components/ResultCard";

export default function Home() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const analyze = async () => {
    setError("");
    if (!text && !url) {
      setError("Please paste article text or provide a URL.");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header />
      <main className="container">
        <section className="input-card">
          <h2>Paste article text or URL</h2>
          <textarea
            rows={8}
            placeholder="Paste article text..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            placeholder="Or paste article URL (optional)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <div className="actions">
            <button className="btn" onClick={analyze} disabled={loading}>
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
        </section>

        {result && <ResultCard data={result} />}
      </main>
    </div>
  );
}

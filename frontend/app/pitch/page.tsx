"use client";

import { useState, useEffect } from "react";
import { generatePitch, exportPitch } from "../../lib/api";
import SlideList from "../../components/pitch/slide-list";
import SlideEditor from "../../components/pitch/slide-editor";

interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content?: any;
}

interface PitchDeck {
  id: string;
  ticker: string;
  deal_type: string;
  slides: Slide[];
}

export default function PitchPage() {
  const [ticker, setTicker] = useState("");
  const [targetTicker, setTargetTicker] = useState("");
  const [advisors, setAdvisors] = useState("");
  const [dealType, setDealType] = useState("M&A");
  const [format, setFormat] = useState("pptx");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [showGenerateForm, setShowGenerateForm] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log("showGenerateForm changed to:", showGenerateForm);
  }, [showGenerateForm]);

  async function handleGenerate() {
    setError(null);
    setLoading(true);
    try {
      const data = await generatePitch({
        ticker,
        target_ticker: targetTicker,
        deck_type: dealType,
        deal_type: dealType as any,
        advisors: advisors.split(',').map(a => a.trim())
      });
      setResult(data);
      if (data.slides && data.slides.length > 0) {
        setSelectedSlideId(data.slides[0].slide_id);
      }
      setShowGenerateForm(false);
    } catch (err: any) {
      setError(err.message || "Pitch generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!result || !result.pitch_id) {
      setError("No deck to export");
      return;
    }
    setError(null);
    setExporting(true);
    try {
      const data = await exportPitch({ pitch_id: result.pitch_id });
      alert(`Export ready: ${data.file_url}`);
    } catch (err: any) {
      setError(err.message || "Export failed");
    } finally {
      setExporting(false);
    }
  }

  const handleUpdateSlide = (slideId: string, updates: Partial<Slide>) => {
    if (!result) return;
    const updatedSlides = result.slides.map((slide: Slide) =>
      slide.slide_id === slideId ? { ...slide, ...updates } : slide
    );
    setResult({ ...result, slides: updatedSlides });
  };

  const selectedSlide = result?.slides?.find((s: Slide) => s.slide_id === selectedSlideId) || null;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
            AI-powered pitch decks for M&A, capital raises, and more
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            onClick={() => {
              console.log("Clicked Generate Deck Button (Top)");
              setShowGenerateForm(true);
            }}
            style={{
              padding: "0.5rem 1.25rem",
              backgroundColor: "#C9A86A",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            + Generate Deck
          </button>
          {result && (
            <>
              <button
                onClick={handleExport}
                disabled={exporting}
                style={{
                  padding: "0.5rem 1.25rem",
                  backgroundColor: "#FFFFFF",
                  color: "#374151",
                  border: "1px solid #E5E7EB",
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: exporting ? "not-allowed" : "pointer",
                }}
              >
                {exporting ? "Exporting..." : "Export PPTX"}
              </button>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                style={{
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #E5E7EB",
                  borderRadius: 8,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                <option value="pptx">PowerPoint</option>
                <option value="pdf">PDF</option>
              </select>
            </>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "0.75rem 1rem",
            backgroundColor: "#FEE2E2",
            border: "1px solid #FCA5A5",
            borderRadius: 8,
            marginBottom: "1rem",
          }}
        >
          <div style={{ color: "#991B1B", fontSize: 14 }}>{error}</div>
        </div>
      )}

      {/* Generate Form Modal */}
      {showGenerateForm && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
          onClick={() => setShowGenerateForm(false)}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: "2rem",
              maxWidth: 500,
              width: "100%",
              margin: "1rem",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: "1.5rem", color: "#111827" }}>
              Generate Pitch Deck
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Acquirer Ticker
                </label>
                <input
                  type="text"
                  placeholder="AAPL"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Target Ticker (Optional)
                </label>
                <input
                  type="text"
                  placeholder="OPENAI"
                  value={targetTicker}
                  onChange={(e) => setTargetTicker(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Advisors (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Goldman Sachs, Evercore"
                  value={advisors}
                  onChange={(e) => setAdvisors(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Deal Type
                </label>
                <select
                  value={dealType}
                  onChange={(e) => setDealType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                >
                  <option value="M&A">M&A</option>
                  <option value="IPO">IPO</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  onClick={handleGenerate}
                  disabled={!ticker || loading}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    backgroundColor: ticker && !loading ? "#C9A86A" : "#D1D5DB",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: ticker && !loading ? "pointer" : "not-allowed",
                  }}
                >
                  {loading ? "Generating..." : "Generate"}
                </button>
                <button
                  onClick={() => setShowGenerateForm(false)}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    backgroundColor: "#FFFFFF",
                    color: "#374151",
                    border: "1px solid #E5E7EB",
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two-pane Editor Layout */}
      {result ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "280px 1fr",
            gap: "1.5rem",
            height: "calc(100vh - 200px)",
          }}
        >
          {/* Left: Slide List */}
          <SlideList
            slides={result.slides || []}
            selectedSlideId={selectedSlideId || undefined}
            onSelectSlide={setSelectedSlideId}
          />

          {/* Right: Slide Editor */}
          <SlideEditor slide={selectedSlide} onUpdate={handleUpdateSlide} />
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: "4rem 2rem",
            textAlign: "center",
            border: "2px dashed #E5E7EB",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: "1rem" }}>📄</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#111827", marginBottom: "0.5rem" }}>
            No Pitch Deck Yet
          </div>
          <div style={{ fontSize: 14, color: "#6B7280", marginBottom: "1.5rem" }}>
            Generate a pitch deck to get started
          </div>
          <button
            onClick={() => {
              console.log("Clicked Generate Deck Button (Empty State)");
              setShowGenerateForm(true);
            }}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#C9A86A",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            + Generate Deck
          </button>
        </div>
      )}
    </div>
  );
}

interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content?: any;
}

export default function SlideEditor({
  slide,
  onUpdate,
}: {
  slide: Slide | null;
  onUpdate?: (slideId: string, updates: Partial<Slide>) => void;
}) {
  if (!slide) {
    return (
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: "2rem",
          border: "1px solid #E5E7EB",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#9CA3AF",
        }}
      >
        Select a slide to edit
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: "1.5rem",
        border: "1px solid #E5E7EB",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>Slide Title</div>
        <input
          type="text"
          value={slide.title}
          onChange={(e) => onUpdate?.(slide.slide_id, { title: e.target.value })}
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            border: "1px solid #E5E7EB",
            borderRadius: 6,
            fontSize: 16,
            fontWeight: 600,
          }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>Slide Type</div>
        <select
          value={slide.type}
          onChange={(e) => onUpdate?.(slide.slide_id, { type: e.target.value })}
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            border: "1px solid #E5E7EB",
            borderRadius: 6,
            fontSize: 14,
          }}
        >
          <option value="title">Title Slide</option>
          <option value="executive_summary">Executive Summary</option>
          <option value="market_overview">Market Overview</option>
          <option value="financial_snapshot">Financial Snapshot</option>
          <option value="valuation">Valuation</option>
          <option value="appendix">Appendix</option>
        </select>
      </div>

      <div style={{ flex: 1, marginBottom: "1rem" }}>
        <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>Content Blocks</div>
        <div
          style={{
            border: "1px solid #E5E7EB",
            borderRadius: 6,
            padding: "1rem",
            minHeight: 200,
            backgroundColor: "#F9FAFB",
          }}
        >
          {slide.content ? (
            <pre style={{ margin: 0, fontSize: 12, color: "#6B7280", whiteSpace: "pre-wrap" }}>
              {JSON.stringify(slide.content, null, 2)}
            </pre>
          ) : (
            <div style={{ color: "#9CA3AF", fontSize: 13 }}>No content blocks yet</div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#C9A86A",
            color: "#FFFFFF",
            border: "none",
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          + Add Block
        </button>
        <button
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#FFFFFF",
            color: "#374151",
            border: "1px solid #E5E7EB",
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          AI Enhance
        </button>
      </div>
    </div>
  );
}

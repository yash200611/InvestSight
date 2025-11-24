interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content?: any;
}

export default function SlideList({
  slides,
  selectedSlideId,
  onSelectSlide,
}: {
  slides: Slide[];
  selectedSlideId?: string;
  onSelectSlide?: (slideId: string) => void;
}) {
  return (
    <div
      style={{
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: "1rem",
        height: "100%",
        overflowY: "auto",
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
        Slides ({slides.length})
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {slides.map((slide, idx) => {
          const isSelected = slide.slide_id === selectedSlideId;
          return (
            <div
              key={slide.slide_id}
              onClick={() => onSelectSlide?.(slide.slide_id)}
              style={{
                backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                border: isSelected ? "2px solid #C9A86A" : "1px solid #E5E7EB",
                borderRadius: 8,
                padding: "0.75rem",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = "#FFFFFF";
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = "transparent";
                }
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 4,
                    backgroundColor: isSelected ? "#C9A86A" : "#E5E7EB",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    color: isSelected ? "#FFFFFF" : "#6B7280",
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
                    {slide.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>{slide.type}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

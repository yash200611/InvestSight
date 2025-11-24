"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { generatePitch, exportPitch } from "../../../lib/api";
import SlideList from "../../../components/pitch/slide-list";
import SlideEditor from "../../../components/pitch/slide-editor";

interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content?: any;
}

export default function PitchTickerPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = (params.ticker as string)?.toUpperCase();

  const [companyData, setCompanyData] = useState<any>(null);
  const [dealType, setDealType] = useState("M&A Advisory");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [showDealTypeSelector, setShowDealTypeSelector] = useState(false);

  // Auto-fetch company data on mount
  useEffect(() => {
    async function fetchCompanyData() {
      if (!ticker) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/company/${ticker}`);
        if (!response.ok) {
          throw new Error('No financial data available for this ticker.');
        }
        
        const data = await response.json();
        setCompanyData(data);
        setShowDealTypeSelector(true);
        
        console.log(`[PITCH] Auto-loaded ${ticker}: ${data.name}`);
      } catch (err: any) {
        setError(err.message || 'Failed to load company data.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchCompanyData();
  }, [ticker]);

  async function handleGenerate() {
    setError(null);
    setGenerating(true);
    
    try {
      const data = await generatePitch({ ticker, deck_type: dealType });
      setResult(data);
      if (data.slides && data.slides.length > 0) {
        setSelectedSlideId(data.slides[0].slide_id);
      }
      setShowDealTypeSelector(false);
      
      console.log(`[PITCH] Generated ${dealType} pitch deck for ${ticker}`);
    } catch (err: any) {
      setError(err.message || "Pitch generation failed");
    } finally {
      setGenerating(false);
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

  if (loading) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ textAlign: "center", paddingTop: "4rem" }}>
          <div style={{ fontSize: 18, color: "#6B7280", marginBottom: 12 }}>
            Loading {ticker} data...
          </div>
          <div style={{ fontSize: 14, color: "#9CA3AF" }}>
            Fetching company profile for pitch deck
          </div>
        </div>
      </div>
    );
  }

  if (error && !companyData) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ textAlign: "center", paddingTop: "4rem" }}>
          <div style={{ fontSize: 18, color: "#EF4444", marginBottom: 12 }}>
            {error}
          </div>
          <button
            onClick={() => router.push('/pitch')}
            style={{
              marginTop: 16,
              padding: "8px 16px",
              fontSize: 14,
              fontWeight: 600,
              color: "#FFFFFF",
              backgroundColor: "#C9A86A",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => router.push('/pitch')}
              style={{
                padding: "6px 12px",
                fontSize: 13,
                color: "#6B7280",
                backgroundColor: "#F9FAFB",
                border: "1px solid #E5E7EB",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              ← Back
            </button>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#111827" }}>
              Pitch Deck: {companyData?.name || ticker}
            </h1>
          </div>
          
          {result && (
            <button
              onClick={handleExport}
              disabled={exporting}
              style={{
                padding: "10px 20px",
                fontSize: 14,
                fontWeight: 600,
                color: "#FFFFFF",
                backgroundColor: exporting ? "#9CA3AF" : "#10B981",
                border: "none",
                borderRadius: 6,
                cursor: exporting ? "not-allowed" : "pointer",
              }}
            >
              {exporting ? "Exporting..." : "Export Deck"}
            </button>
          )}
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
          {companyData?.industry} • Market Cap: ${(companyData?.marketCap || 0).toFixed(1)}M • Revenue: ${(companyData?.revenue || 0).toFixed(1)}M
        </p>
      </div>

      {/* Company Overview Card */}
      {companyData && showDealTypeSelector && (
        <div style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: 12,
          padding: "1.5rem",
          marginBottom: "1.5rem",
        }}>
          <h2 style={{ margin: 0, marginBottom: "1rem", fontSize: 18, fontWeight: 600, color: "#111827" }}>
            Company Overview (Pre-filled)
          </h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Company</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>{companyData.name}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Industry</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>{companyData.industry}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Market Cap</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>${companyData.marketCap.toFixed(1)}M</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Revenue</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>${companyData.revenue.toFixed(1)}M</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>EBITDA</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>${companyData.ebitda.toFixed(1)}M</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Growth</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>{companyData.growth.toFixed(1)}%</div>
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: 600, color: "#374151" }}>
              Select Deal Type:
            </label>
            <select
              value={dealType}
              onChange={(e) => setDealType(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                backgroundColor: "#F9FAFB",
              }}
            >
              <option value="M&A Advisory">M&A Advisory</option>
              <option value="IPO">IPO</option>
              <option value="Equity Raise">Equity Raise</option>
              <option value="Debt Financing">Debt Financing</option>
              <option value="Strategic Partnership">Strategic Partnership</option>
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            style={{
              padding: "12px 24px",
              fontSize: 15,
              fontWeight: 600,
              color: "#FFFFFF",
              backgroundColor: generating ? "#9CA3AF" : "#C9A86A",
              border: "none",
              borderRadius: 8,
              cursor: generating ? "not-allowed" : "pointer",
            }}
          >
            {generating ? "Generating Pitch Deck..." : "Generate Pitch Deck"}
          </button>
        </div>
      )}

      {/* Pitch Deck Editor */}
      {result && result.slides && result.slides.length > 0 && (
        <div style={{ display: "flex", gap: "1.5rem" }}>
          <div style={{ flex: "0 0 300px" }}>
            <SlideList
              slides={result.slides}
              selectedSlideId={selectedSlideId || undefined}
              onSelectSlide={setSelectedSlideId}
            />
          </div>
          <div style={{ flex: 1 }}>
            <SlideEditor
              slide={selectedSlide}
              onUpdate={handleUpdateSlide}
            />
          </div>
        </div>
      )}

      {error && !result && !showDealTypeSelector && (
        <div style={{
          padding: "1rem",
          backgroundColor: "#FEE2E2",
          border: "1px solid #FCA5A5",
          borderRadius: 8,
          color: "#991B1B",
          fontSize: 14,
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

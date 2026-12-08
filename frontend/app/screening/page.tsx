import StockScreener from "../../components/screening/stock-screener";

export const dynamic = "force-dynamic";

export default function ScreeningPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Screening</h1>
          <p className="page-sub">
            Filter an equity universe by sector, size, valuation and profitability. Fundamentals and quotes come from
            Finnhub (fundamentals cached daily, quotes every 60 seconds; may be delayed).
          </p>
        </div>
      </div>

      <StockScreener />

      <div style={{ fontSize: 12, color: "var(--text-3)" }}>
        Universe is capped to stay within the data provider&apos;s free-tier rate limit. Connect a higher-tier key to
        expand coverage to the full market.
      </div>
    </div>
  );
}

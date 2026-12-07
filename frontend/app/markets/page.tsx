import LiveQuoteGrid from "../../components/markets/live-quote-grid";
import { MARKET_GROUPS } from "../../lib/markets-config";

export const dynamic = "force-dynamic";

export default function MarketsPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Global Markets</h1>
          <p className="page-sub">
            Live cross-asset prices — equities, fixed income, commodities, FX and crypto. Indices, rates and currencies
            track liquid ETF proxies; crypto is spot from Binance. Quotes refresh automatically.
          </p>
        </div>
      </div>

      {MARKET_GROUPS.map((group) => (
        <section key={group.key} className="card">
          <div className="card-head">
            <div>
              <div className="section-title">{group.title}</div>
              <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>{group.note}</div>
            </div>
          </div>
          <div className="card-body">
            <LiveQuoteGrid symbols={group.symbols} />
          </div>
        </section>
      ))}
    </div>
  );
}

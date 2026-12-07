import LiveQuoteGrid from "../../components/markets/live-quote-grid";
import { PRIVATE_MARKET_PROXIES } from "../../lib/markets-config";

export const dynamic = "force-dynamic";

export default function PrivateMarketsPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Private Markets</h1>
          <p className="page-sub">
            Private equity, venture, growth and private credit coverage — anchored by a live monitor of listed
            alternative-asset managers and BDCs as public proxies for the asset class.
          </p>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <div className="section-title">Listed Alternatives Monitor</div>
            <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>PE managers &amp; private-credit BDCs</div>
          </div>
          <span className="badge badge-brand">Public proxy</span>
        </div>
        <div className="card-body">
          <LiveQuoteGrid symbols={PRIVATE_MARKET_PROXIES} />
        </div>
      </section>

    </div>
  );
}

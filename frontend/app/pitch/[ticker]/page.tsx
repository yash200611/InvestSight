import PitchWorkspace from "../../../components/pitch/pitch-workspace";

export default function PitchTickerPage({ params }: { params: { ticker: string } }) {
  return <PitchWorkspace initialTicker={decodeURIComponent(params.ticker)} />;
}

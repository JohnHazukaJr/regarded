import { useViewStats } from "../hooks/queries";

export default function ViewsCard() {
  const { data: stats } = useViewStats();
  const buckets = stats?.buckets ?? Array<number>(10).fill(0);
  const max = Math.max(1, ...buckets);

  let delta: number | null = null;
  if (stats && stats.prior_30 > 0) {
    delta = Math.round(((stats.last_30 - stats.prior_30) / stats.prior_30) * 100);
  }

  return (
    <div className="views-card">
      <div className="views-head">
        <span className="eyebrow">Profile views</span>
        {delta !== null && (
          <span className={`views-delta${delta < 0 ? " is-down" : ""}`}>
            {delta >= 0 ? "+" : ""}
            {delta}%
          </span>
        )}
      </div>
      <div className="views-count">{stats?.last_30 ?? 0}</div>
      <div className="views-sub">in the last 30 days</div>
      <div className="sparkbars" aria-hidden="true">
        {buckets.map((n, i) => (
          <span key={i} style={{ height: `${Math.max(6, Math.round((n / max) * 100))}%` }} />
        ))}
      </div>
    </div>
  );
}

import { useFlightStore } from '../../store/useFlightStore';

const STATUS_COLORS: Record<string, string> = {
  idle: '#888',
  fetching: '#4da6ff',
  ok: '#4dff88',
  error: '#ff4d4d',
  'rate-limited': '#ffaa4d',
};

export function StatsOverlay() {
  const totalCount = useFlightStore((s) => s.totalCount);
  const apiStatus = useFlightStore((s) => s.apiStatus);
  const lastError = useFlightStore((s) => s.lastError);

  return (
    <div className="stats-overlay">
      <div className="stats-row">
        <span
          className="status-dot"
          style={{ backgroundColor: STATUS_COLORS[apiStatus] || '#888' }}
        />
        <span>
          {totalCount.toLocaleString()} aircraft tracked
        </span>
      </div>
      {apiStatus === 'error' && lastError && (
        <div className="stats-error">{lastError}</div>
      )}
      {apiStatus === 'rate-limited' && (
        <div className="stats-error">Rate limited - backing off</div>
      )}
    </div>
  );
}

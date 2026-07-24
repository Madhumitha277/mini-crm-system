import { FiArrowUp, FiArrowDown, FiMinus } from 'react-icons/fi';

// trend: positive number = up (good), negative = down, 0/undefined = flat.
// trendGood: whether an upward trend should be styled as good (default true).
// Pass trend={null} to hide the trend row entirely.
const StatCard = ({ label, value, icon, accent = 'default', trend, trendGood = true }) => {
  const showTrend = trend !== null && trend !== undefined;
  const isUp = trend > 0;
  const isDown = trend < 0;
  const goodDirection = trendGood ? isUp : isDown;
  const badDirection = trendGood ? isDown : isUp;

  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-body">
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
        {showTrend && (
          <span className={`stat-trend ${goodDirection ? 'trend-up' : badDirection ? 'trend-down' : 'trend-flat'}`}>
            {isUp ? <FiArrowUp /> : isDown ? <FiArrowDown /> : <FiMinus />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;

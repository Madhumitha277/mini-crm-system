const Skeleton = ({ width = '100%', height = '16px', radius = '6px', style = {} }) => (
  <span
    className="skeleton"
    style={{ width, height, borderRadius: radius, display: 'inline-block', ...style }}
  />
);

export const SkeletonCard = () => (
  <div className="card skeleton-card">
    <Skeleton width="40%" height="14px" style={{ marginBottom: 10 }} />
    <Skeleton width="60%" height="26px" />
  </div>
);

export const SkeletonTableRows = ({ rows = 5, cols = 8 }) => (
  <div className="table-wrap">
    <table className="lead-table">
      <tbody>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r}>
            {Array.from({ length: cols }).map((__, c) => (
              <td key={c}>
                <Skeleton height="14px" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Skeleton;

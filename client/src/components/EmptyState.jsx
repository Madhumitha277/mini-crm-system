const EmptyState = ({ icon, title, message, action }) => (
  <div className="empty-state rich-empty-state">
    {icon && <div className="empty-state-icon">{icon}</div>}
    {title && <h4>{title}</h4>}
    {message && <p>{message}</p>}
    {action}
  </div>
);

export default EmptyState;

const Spinner = ({ size = 'md', label = 'Loading...' }) => {
  const sizeClass = size === 'sm' ? 'spinner-sm' : size === 'lg' ? 'spinner-lg' : 'spinner-md';
  return (
    <div className="spinner-wrap">
      <div className={`spinner ${sizeClass}`} />
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
};

export default Spinner;

const LoadingSpinner = ({ fullScreen = false, text = 'Loading Atelier...' }) => {
  if (fullScreen) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-maison-bg">
        <div className="w-8 h-8 border border-maison-beige border-t-maison-dark rounded-full animate-spin mb-4" />
        <p className="text-[11px] uppercase tracking-[0.25em] text-maison-taupe">{text}</p>
      </div>
    );
  }

  return (
    <div className="py-16 flex flex-col items-center justify-center">
      <div className="w-7 h-7 border border-maison-beige border-t-maison-dark rounded-full animate-spin mb-3" />
      <p className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe">{text}</p>
    </div>
  );
};

export default LoadingSpinner;

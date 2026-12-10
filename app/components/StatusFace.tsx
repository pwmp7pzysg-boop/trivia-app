type StatusFaceProps = {
  emoji: string;
  title: string;
  text: string;
  code?: string; // small status code, e.g. "429", so you know why it failed
  buttonLabel?: string;
  onButton?: () => void;
  spinning?: boolean; // wobble the emoji (for loading)
  isError?: boolean;
};

// One screen for the loading, error and empty faces.
export default function StatusFace({
  emoji,
  title,
  text,
  code,
  buttonLabel,
  onButton,
  spinning,
  isError,
}: StatusFaceProps) {
  return (
    <div className="status-face" role={isError ? "alert" : "status"}>
      <span className={spinning ? "status-emoji loading-car" : "status-emoji"} aria-hidden="true">
        {emoji}
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {buttonLabel && onButton && (
        <button type="button" className="primary-button" onClick={onButton} autoFocus>
          {buttonLabel}
        </button>
      )}
      {code && <small className="status-code">Status: {code}</small>}
    </div>
  );
}

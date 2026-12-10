export type Mode = "live" | "ai";

type ModeTabsProps = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

// The switch between live questions (Open Trivia DB) and AI mode.
export default function ModeTabs({ mode, onChange }: ModeTabsProps) {
  return (
    <div className="mode-tabs" role="tablist" aria-label="Question mode">
      <button
        type="button"
        role="tab"
        aria-selected={mode === "live"}
        className={mode === "live" ? "mode-tab active" : "mode-tab"}
        onClick={() => onChange("live")}
      >
        🏁 Live questions
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "ai"}
        className={mode === "ai" ? "mode-tab active" : "mode-tab"}
        onClick={() => onChange("ai")}
      >
        🤖 AI mode
      </button>
    </div>
  );
}

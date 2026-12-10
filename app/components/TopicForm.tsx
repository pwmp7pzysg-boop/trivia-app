import type { FormEvent } from "react";

type TopicFormProps = {
  topic: string;
  onTopicChange: (topic: string) => void;
  onSubmit: () => void;
};

// AI mode start screen: the player types any topic and taps "Quiz me".
export default function TopicForm({ topic, onTopicChange, onSubmit }: TopicFormProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (topic.trim()) onSubmit();
  }

  return (
    <form className="status-face topic-form" onSubmit={handleSubmit}>
      <span className="status-emoji" aria-hidden="true">🤖</span>
      <h2>Quiz me on anything!</h2>
      <p>Type any topic and the AI will write 5 brand-new questions about it.</p>
      <input
        className="topic-input"
        type="text"
        value={topic}
        onChange={(event) => onTopicChange(event.target.value)}
        placeholder="e.g. Kuwaiti football, Studio Ghibli…"
        aria-label="Quiz topic"
        maxLength={100}
        autoFocus
      />
      <button type="submit" className="primary-button" disabled={!topic.trim()}>
        Quiz me
      </button>
    </form>
  );
}

type Props = {
  activeTags: { b: boolean; i: boolean; u: boolean };
  onToggle: (tag: "b" | "i" | "u") => void;
};

export default function Toolbar({ activeTags, onToggle }: Props) {
  const buttons = [
    { tag: "b" as const, label: <b>B</b> },
    { tag: "i" as const, label: <i>I</i> },
    { tag: "u" as const, label: <u>U</u> },
  ];

  return (
    <div className="toolbar">
      {buttons.map(({ tag, label }) => (
        <div
          key={tag}
          className={`meb ${activeTags[tag] ? "active" : ""}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onToggle(tag)}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

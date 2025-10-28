import { ActiveTabs, TabButtons, Tag } from "./types";

type Props = {
  activeTags: ActiveTabs;
  onToggle: (tag: Tag) => void;
};

export default function Toolbar({ activeTags, onToggle }: Props) {

  const buttons: TabButtons[] = [
    { tag: "b", label: <b>B</b> },
    { tag: "i", label: <i>I</i> },
    { tag: "u", label: <u>U</u> },
  ];

  return (
    <div className="toolbar">
      {buttons.map(({ tag, label }) => {
        const className = `meb ${activeTags[tag] ? "active" : ""}`;
        return (
          <div key={tag} className={className} onMouseDown={(e) => e.preventDefault()} onClick={() => onToggle(tag)}>
            {label}
          </div>
        )
      })}
    </div>
  );
}

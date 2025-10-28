import { useEffect, useState } from "react";
import MessageEditor from "./MessageEditor";

// Fake list of users for the mention popup
const users = [
  { id: "101", name: "John Doe" },
  { id: "102", name: "Jane Smith" },
  { id: "103", name: "Alex Johnson" },
];

export default function DemoChat() {
  const [value, setValue] = useState<string>("");
  const [showMentions, setShowMentions] = useState(false);
  const [insertMentionFn, setInsertMentionFn] =
    useState<(name: string, id: string) => void>();

  // This runs when MessageEditor calls onMention()
  const handleMentionTrigger = () => {
    setShowMentions(true);
  };

  // This runs when MessageEditor gives us insertMentionTag
  const handleSelectMentionSetup = (
    insertFn: (name: string, id: string) => void
  ) => {
    setInsertMentionFn(() => insertFn);
  };

  // Handle send
  const handleSend = (html: string, markdown: string) => {
    console.log("HTML sent:", html);
    console.log("Markdown sent:", markdown);
    setValue(markdown);
  };

  useEffect(() => {
    console.log("Editor content changed:", value);
  }, [value]);

  return (
    <div style={{ position: "relative", padding: 20 }}>
      
      <MessageEditor
        onSend={handleSend}
      />
    </div>
  );
}

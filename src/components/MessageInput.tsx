import { Send } from "lucide-react";
import { memo, useState, useRef } from "react";

const MessageInput = memo(
  ({
    onSend,
    disabled,
  }: {
    onSend: (content: string) => void;
    disabled: boolean;
  }) => {
    const [input, setInput] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = () => {
      if (input.trim() && !disabled) {
        onSend(input.trim());
        setInput("");
        inputRef.current?.focus();
      }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    };

    return (
      <div className="border-t border-slate-700 bg-slate-900/50 backdrop-blur-sm p-4">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            disabled={disabled}
            className="flex-1 bg-slate-800 text-slate-100 placeholder-slate-500 px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || disabled}
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }
);

export default MessageInput;

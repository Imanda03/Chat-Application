import { Circle } from "lucide-react";
import { memo } from "react";
import type { TypingUser } from "../utils/Type";

const TypingIndicator = memo(({ users }: { users: TypingUser[] }) => {
  if (users.length === 0) return null;

  const displayText =
    users.length === 1
      ? `${users[0].username} is typing`
      : users.length === 2
      ? `${users[0].username} and ${users[1].username} are typing`
      : `${users.length} people are typing`;

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400">
      <span>{displayText}</span>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <Circle
            key={i}
            className="w-1.5 h-1.5 fill-slate-400 animate-pulse"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
});

export default TypingIndicator;

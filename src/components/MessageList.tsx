import { memo, useRef, useMemo, useEffect } from "react";
import { groupMessages } from "../utils/helper";
import type { Message } from "../utils/Type";
import MessageBubble from "./Messagebubble";

const MessageList = memo(
  ({
    messages,
    currentUserId,
  }: {
    messages: Message[];
    currentUserId: string;
  }) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const groupedMessages = useMemo(() => groupMessages(messages), [messages]);

    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    return (
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {groupedMessages.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-1">
            {group.map((msg, msgIndex) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={msg.userId === currentUserId}
                showAvatar={msgIndex === 0}
              />
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    );
  }
);

export default MessageList;

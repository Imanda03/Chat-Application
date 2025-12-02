import { memo } from "react";
import { formatTimestamp } from "../utils/helper";
import type { Message } from "../utils/Type";
import Avatar from "./Avatar";

const MessageBubble = memo(
  ({
    message,
    isOwn,
    showAvatar,
  }: {
    message: Message;
    isOwn: boolean;
    showAvatar: boolean;
  }) => {
    return (
      <div
        className={`flex gap-3 mb-1 animate-in slide-in-from-right-5 fade-in duration-200 ${
          isOwn ? "flex-row-reverse" : ""
        }`}
      >
        <div className="flex-shrink-0">
          {showAvatar ? (
            <Avatar username={message.username} size="sm" />
          ) : (
            <div className="w-8" />
          )}
        </div>
        <div
          className={`flex flex-col max-w-[70%] ${
            isOwn ? "items-end" : "items-start"
          }`}
        >
          {showAvatar && (
            <span className="text-xs text-slate-400 mb-1 px-1">
              {message.username}
            </span>
          )}
          <div
            className={`px-4 py-2 rounded-2xl shadow-lg ${
              isOwn
                ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white"
                : "bg-slate-800 text-slate-100 border border-slate-700"
            }`}
          >
            <p className="text-sm leading-relaxed break-words">
              {message.content}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-1 px-1">
            <span className="text-[11px] text-slate-500">
              {formatTimestamp(message.timestamp)}
            </span>
            {isOwn && (
              <span
                className={`text-[11px] ${
                  message.status === "sent"
                    ? "text-emerald-500"
                    : message.status === "sending"
                    ? "text-yellow-500"
                    : "text-red-500"
                }`}
              >
                {message.status === "sent"
                  ? "✓"
                  : message.status === "sending"
                  ? "○"
                  : "✗"}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }
);

export default MessageBubble;

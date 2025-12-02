import { memo } from "react";
import { formatTimestamp } from "../utils/helper";
import type { User, Message } from "../utils/Type";
import Avatar from "./Avatar";

const UserList = memo(
  ({
    users,
    isOpen,
    onClose,
    messages,
  }: {
    users: User[];
    isOpen: boolean;
    onClose: () => void;
    messages?: Message[];
  }) => {
    if (!isOpen) return null;

    return (
      <div className="absolute right-0 top-0 bottom-0 w-64 bg-slate-900 border-l border-slate-700 shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h3 className="font-semibold text-slate-100">
            Online Users ({users.filter((u) => u.status === "online").length})
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto h-[calc(100%-60px)]">
          {users.map((user) => (
            <div
              key={user.id}
              className="px-4 py-3 hover:bg-slate-800/50 cursor-pointer transition-colors flex items-center gap-3"
            >
              <Avatar username={user.username} status={user.status} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {user.username}
                </p>
                <p className="text-xs text-slate-500">
                  {user.status === "online"
                    ? "Active now"
                    : `Last seen ${formatTimestamp(user.lastActive || 0)}`}
                </p>
              </div>
            </div>
          ))}
        </div>
        {/* Recent messages */}
        <div className="border-t border-slate-700 p-3">
          <h4 className="text-sm text-slate-300 mb-2">Recent messages</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {(messages || [])
              .slice()
              .reverse()
              .slice(0, 10)
              .map((m) => (
                <div key={m.id} className="text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200 truncate mr-2">
                      {m.username}
                    </span>
                    <span className="text-slate-500 ml-2">
                      {formatTimestamp(m.timestamp)}
                    </span>
                  </div>
                  <div className="truncate text-slate-400">{m.content}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }
);

export default UserList;

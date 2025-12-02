import { Users, Edit3, Check, X } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import ConnectionStatus from "../components/ConnectionStatus";
import MessageInput from "../components/MessageInput";
import MessageList from "../components/MessageList";
import TypingIndicator from "../components/TypingIndicator";
import UserList from "../components/UserList";
import useTypingIndicator from "../hook/useTypingIndicator ";
import type { User, Message } from "../utils/Type";
import useSocketIO from "@/hook/useSocketIO";

const ChatApp = () => {
  const [currentUser, setCurrentUser] = useState<User>({
    id: `user-${Math.random().toString(36).substr(2, 9)}`,
    username: `User${Math.floor(Math.random() * 1000)}`,
    avatar: "",
    status: "online",
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser.username);

  const [showUserList, setShowUserList] = useState(false);
  const { typingUsers } = useTypingIndicator();

  // IMPORTANT: Change this URL to your backend server
  // For local testing with the included backend server: 'http://localhost:5050'
  const BACKEND_URL = "http://localhost:5050";

  const {
    connectionState,
    messages,
    onlineUsers,
    sendMessage,
    sendTypingIndicator,
    updateUser,
  } = useSocketIO(BACKEND_URL, currentUser);

  useEffect(() => {
    setNameInput(currentUser.username);
  }, [currentUser.username]);

  const handleSendMessage = useCallback(
    (content: string) => {
      const message: Omit<Message, "status"> = {
        id: `msg-${Date.now()}-${Math.random()}`,
        userId: currentUser.id,
        username: currentUser.username,
        content,
        timestamp: Date.now(),
      };
      sendMessage(message);
      sendTypingIndicator(false);
    },
    [currentUser, sendMessage, sendTypingIndicator]
  );

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 font-['Inter',sans-serif]">
      <div className="w-full max-w-5xl h-[90vh] bg-slate-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="bg-slate-900/90 backdrop-blur-sm border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-100">Real-Time Chat</h1>
            <ConnectionStatus state={connectionState} />
            <div className="ml-4 flex items-center gap-2 text-sm text-slate-200">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="px-2 py-1 rounded bg-slate-800 text-slate-100"
                  />
                  <button
                    onClick={() => {
                      const newName = nameInput.trim() || currentUser.username;
                      setCurrentUser((prev) => ({
                        ...prev,
                        username: newName,
                      }));
                      updateUser({ username: newName });
                      setIsEditingName(false);
                    }}
                    className="p-1 rounded hover:bg-slate-700"
                    aria-label="Save name"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setNameInput(currentUser.username);
                      setIsEditingName(false);
                    }}
                    className="p-1 rounded hover:bg-slate-700"
                    aria-label="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm">{currentUser.username}</span>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="p-1 rounded hover:bg-slate-700"
                    aria-label="Edit name"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowUserList(!showUserList)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors"
          >
            <Users className="w-4 h-4" />
            <span className="text-sm">
              {
                onlineUsers.filter(
                  (u: { status: string }) => u.status === "online"
                ).length
              }
            </span>
          </button>
        </div>

        {/* Messages Area */}
        <MessageList messages={messages} currentUserId={currentUser.id} />

        {/* Typing Indicator */}
        <TypingIndicator users={typingUsers} />

        {/* Input Area */}
        <MessageInput
          onSend={handleSendMessage}
          disabled={connectionState !== "connected"}
        />

        {/* User List Sidebar */}
        <UserList
          users={onlineUsers}
          messages={messages}
          isOpen={showUserList}
          onClose={() => setShowUserList(false)}
        />
      </div>
    </div>
  );
};

export default ChatApp;

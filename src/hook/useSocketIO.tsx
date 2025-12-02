import { useState, useRef, useCallback, useEffect } from "react";
import { io, Socket } from "socket.io-client";
import type { ConnectionState, Message, User } from "../utils/Type";

const useSocketIO = (url: string, currentUser: User) => {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!url) return;

    const socket = io(url, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectionState("connected");

      // Register user on connect
      socket.emit("user:register", {
        userId: currentUser.id,
        username: currentUser.username,
        avatar: currentUser.avatar,
      });
    });

    socket.on("disconnect", () => {
      setConnectionState("disconnected");
    });

    socket.on("connect_error", () => {
      setConnectionState("disconnected");
    });

    socket.on("user:registered", (payload: any) => {
      // ack from server
      console.log("✅ User registered successfully", payload);
    });

    socket.on("messages:history", (data: Message[]) => {
      setMessages(data || []);
    });

    socket.on("message:received", (message: Message) => {
      setMessages((prev) => {
        const exists = prev.find((m) => m.id === message.id);
        if (exists) return prev;
        return [...prev, message];
      });
    });

    socket.on("message:delivered", (ack: any) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === ack.messageId ? { ...m, status: "sent" as const } : m
        )
      );
    });

    socket.on("users:list", (data: User[]) => {
      setOnlineUsers(data || []);
    });

    socket.on("user:joined", (user: User) => {
      setOnlineUsers((prev) => [...prev, user]);
    });

    socket.on("user:left", (data: { userId: string }) => {
      setOnlineUsers((prev) => prev.filter((u) => u.id !== data.userId));
    });

    socket.on("typing:user", () => {
      // The typing indicator hook can consume this via onlineUsers or a separate hook
      // For now we ignore here; components can implement their own handling if needed
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [url, currentUser]);

  const sendMessage = useCallback((message: Omit<Message, "status">) => {
    const fullMessage = { ...message, status: "sending" as const };

    // Optimistic update
    setMessages((prev) => [...prev, fullMessage]);

    if (socketRef.current?.connected) {
      socketRef.current.emit("message:send", message);
    }
  }, []);

  const sendTypingIndicator = useCallback(
    (isTyping: boolean) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit(isTyping ? "typing:start" : "typing:stop", {
          userId: currentUser.id,
          username: currentUser.username,
        });
      }
    },
    [currentUser]
  );

  return {
    connectionState,
    messages,
    onlineUsers,
    sendMessage,
    sendTypingIndicator,
    updateUser: (update: Partial<User>) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("user:update", {
          ...update,
          userId: currentUser.id,
        });
      }
    },
  };
};

export default useSocketIO;

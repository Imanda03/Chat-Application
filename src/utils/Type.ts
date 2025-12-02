export interface Message {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: number;
  status: "sending" | "sent" | "failed";
}

export interface User {
  id: string;
  username: string;
  avatar: string;
  status: "online" | "offline";
  lastActive?: number;
}

export interface TypingUser {
  userId: string;
  username: string;
  timestamp: number;
}

export type ConnectionState =
  | "connecting"
  | "connected"
  | "disconnected"
  | "reconnecting";

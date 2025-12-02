import type { Message } from "./Type";
export const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return date.toLocaleDateString();
};

export const groupMessages = (messages: Message[]): Message[][] => {
  const grouped: Message[][] = [];
  let currentGroup: Message[] = [];

  messages.forEach((msg, index) => {
    if (index === 0) {
      currentGroup = [msg];
    } else {
      const prevMsg = messages[index - 1];
      const timeDiff = msg.timestamp - prevMsg.timestamp;
      const sameUser = msg.userId === prevMsg.userId;

      // Group if same user and within 2 minutes
      if (sameUser && timeDiff < 120000) {
        currentGroup.push(msg);
      } else {
        grouped.push(currentGroup);
        currentGroup = [msg];
      }
    }
  });

  if (currentGroup.length > 0) {
    grouped.push(currentGroup);
  }

  return grouped;
};

export const generateAvatar = (username: string): string => {
  const colors = [
    "bg-blue-500",
    "bg-emerald-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-orange-500",
  ];
  const index = username.charCodeAt(0) % colors.length;
  return colors[index];
};

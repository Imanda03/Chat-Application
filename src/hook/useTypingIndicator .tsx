import { useState, useRef, useCallback, useEffect } from "react";
import type { TypingUser } from "../utils/Type";

const useTypingIndicator = () => {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const timeoutRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  const addTypingUser = useCallback((userId: string, username: string) => {
    setTypingUsers((prev) => {
      const exists = prev.find((u) => u.userId === userId);
      if (exists) return prev;
      return [...prev, { userId, username, timestamp: Date.now() }];
    });

    // Clear existing timeout
    if (timeoutRef.current[userId]) {
      clearTimeout(timeoutRef.current[userId]);
    }

    // Auto-remove after 3 seconds
    timeoutRef.current[userId] = setTimeout(() => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      delete timeoutRef.current[userId];
    }, 3000);
  }, []);

  const removeTypingUser = useCallback((userId: string) => {
    setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    if (timeoutRef.current[userId]) {
      clearTimeout(timeoutRef.current[userId]);
      delete timeoutRef.current[userId];
    }
  }, []);

  useEffect(() => {
    return () => {
      Object.values(timeoutRef.current).forEach(clearTimeout);
    };
  }, []);

  return { typingUsers, addTypingUser, removeTypingUser };
};

export default useTypingIndicator;

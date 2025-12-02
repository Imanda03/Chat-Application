import { memo } from "react";
import { generateAvatar } from "../utils/helper";

const Avatar = memo(
  ({
    username,
    status,
    size = "md",
  }: {
    username: string;
    status?: "online" | "offline";
    size?: "sm" | "md" | "lg";
  }) => {
    const sizeClasses = {
      sm: "w-8 h-8 text-xs",
      md: "w-10 h-10 text-sm",
      lg: "w-12 h-12 text-base",
    };

    const statusSize = {
      sm: "w-2 h-2",
      md: "w-2.5 h-2.5",
      lg: "w-3 h-3",
    };

    return (
      <div className="relative">
        <div
          className={`${sizeClasses[size]} ${generateAvatar(
            username
          )} rounded-full flex items-center justify-center text-white font-semibold`}
        >
          {username.charAt(0).toUpperCase()}
        </div>
        {status && (
          <div
            className={`absolute bottom-0 right-0 ${statusSize[size]} ${
              status === "online" ? "bg-emerald-500" : "bg-gray-500"
            } rounded-full border-2 border-slate-900`}
          />
        )}
      </div>
    );
  }
);

export default Avatar;

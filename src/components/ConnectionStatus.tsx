import { Loader2, Wifi, WifiOff } from "lucide-react";
import { memo } from "react";
import type { ConnectionState } from "../utils/Type";

const ConnectionStatus = memo(({ state }: { state: ConnectionState }) => {
  const statusConfig = {
    connecting: {
      icon: Loader2,
      color: "text-yellow-500",
      text: "Connecting...",
      animate: true,
    },
    connected: {
      icon: Wifi,
      color: "text-emerald-500",
      text: "Connected",
      animate: false,
    },
    disconnected: {
      icon: WifiOff,
      color: "text-red-500",
      text: "Disconnected",
      animate: false,
    },
    reconnecting: {
      icon: Loader2,
      color: "text-yellow-500",
      text: "Reconnecting...",
      animate: true,
    },
  };

  const config = statusConfig[state];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
      <Icon
        className={`w-4 h-4 ${config.color} ${
          config.animate ? "animate-spin" : ""
        }`}
      />
      <span className="text-xs text-slate-300">{config.text}</span>
    </div>
  );
});

export default ConnectionStatus;

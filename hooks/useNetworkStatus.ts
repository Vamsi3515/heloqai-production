import { useEffect, useState } from "react";

type NetworkStatus = {
  online: boolean;
  effectiveType?: string | null;
  downlink?: number | null;
  saveData?: boolean;
  isWeak: boolean;
};

export default function useNetworkStatus(pollInterval = 3000): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    online: typeof navigator !== "undefined" ? navigator.onLine : true,
    effectiveType: (navigator as any)?.connection?.effectiveType ?? null,
    downlink: (navigator as any)?.connection?.downlink ?? null,
    saveData: (navigator as any)?.connection?.saveData ?? false,
    isWeak: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const update = () => {
      const conn = (navigator as any).connection;
      const effectiveType = conn?.effectiveType ?? null;
      const downlink = conn?.downlink ?? null;
      const saveData = conn?.saveData ?? false;
      const online = navigator.onLine;

      // Heuristics for weak connection
      const isWeak = !online ||
        saveData ||
        (effectiveType === "2g") ||
        (effectiveType === "slow-2g") ||
        (typeof downlink === "number" && downlink > 0 && downlink < 0.5);

      setStatus({ online, effectiveType, downlink, saveData, isWeak });
    };

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    const conn = (navigator as any).connection;
    if (conn && typeof conn.addEventListener === "function") {
      conn.addEventListener("change", update);
    }

    const interval = setInterval(update, pollInterval);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      if (conn && typeof conn.removeEventListener === "function") {
        conn.removeEventListener("change", update);
      }
      clearInterval(interval);
    };
  }, [pollInterval]);

  return status;
}

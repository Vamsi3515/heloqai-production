"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useNetworkStatus from "@/hooks/useNetworkStatus";
import { WifiOff, Wifi } from "lucide-react";

export default function WeakNetworkAlert() {
  const { online, effectiveType, downlink, saveData, isWeak } = useNetworkStatus(2000);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // show when weak or offline
    if (isWeak) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [isWeak]);

  // Auto-hide after 6s when online but weak (if desired) — keep visible when offline
  useEffect(() => {
    if (!visible) return;
    if (!online) return; // keep showing if fully offline until back online

    const t = setTimeout(() => setVisible(false), 6000);
    return () => clearTimeout(t);
  }, [visible, online]);

  const title = !online ? "No internet connection" : "Weak internet signal";
  const subtitle = !online
    ? "You're offline — some features may not work."
    : saveData
    ? "Data saver is enabled or connection is slow."
    : `Connection: ${effectiveType ?? "unknown"}${downlink ? ` • ${downlink} Mbps` : ""}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          role="status"
          aria-live="polite"
          className="fixed right-4 top-20 z-[9999] w-[320px] sm:w-[360px] bg-white/6 backdrop-blur-sm border border-white/10 rounded-xl shadow-lg p-3 text-sm text-white"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-pink-600 to-purple-600">
              {!online ? <WifiOff size={20} /> : <Wifi size={20} />}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3">
                <div className="font-semibold text-black dark:text-white">{title}</div>
                <div className="text-xs text-black dark:text-gray-300">{online ? "Online" : "Offline"}</div>
              </div>
              <div className="mt-1 text-xs text-black dark:text-gray-300">{subtitle}</div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

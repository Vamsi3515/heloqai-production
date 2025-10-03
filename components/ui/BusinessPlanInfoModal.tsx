"use client";

import { Info } from "lucide-react";
import { motion } from "framer-motion";

const BusinessPlanInfoModal = ({
  isOpen,
  onClose,
  orgEmail,
}: {
  isOpen: boolean;
  onClose: () => void;
  orgEmail?: string | null;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md rounded-2xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-lg text-left"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-500/10">
            <Info className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Plan Managed by Your Organization
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
              This plan is part of a team subscription.
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600 dark:text-gray-300">
          To upgrade, downgrade, or make other changes, please contact your
          organization's administrator.
        </p>
        {orgEmail && (
          <p className="mt-2 text-sm text-slate-600 dark:text-gray-300">
            Administrator Contact:{" "}
            <a
              href={`mailto:${orgEmail}`}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              {orgEmail}
            </a>
          </p>
        )}
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
          >
            I Understand
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default BusinessPlanInfoModal;
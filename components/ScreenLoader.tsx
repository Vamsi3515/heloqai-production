import { CircularProgress } from "@heroui/react";
import React from "react";

const ScreenLoader = () => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <CircularProgress
          size="lg"
          className="text-white" 
        />
        <p className="text-white text-lg font-semibold">
          Initializing secure payment...
        </p>
      </div>
    </div>
  );
};

export default ScreenLoader;
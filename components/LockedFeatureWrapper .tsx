import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";

const LockedFeatureWrapper: React.FC<{
  isLocked: boolean;
  title: string;
  children: React.ReactNode;
}> = ({ isLocked, title, children }) => {
  const router = useRouter();

  if (!isLocked) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <div className="blur-md pointer-events-none">{children}</div>
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-2xl bg-black/15 dark:bg-black/50">
        <Lock className="h-10 w-10 text-white" />
        <h4 className="text-lg font-bold text-white">Feature Locked</h4>
        <p className="text-sm text-black dark:text-gray-300">Upgrade your plan to unlock <span className="font-bold text-gray-900 dark:text-yellow-500">{title}</span></p>
        <button
          onClick={() => router.push("/dashboard/subscription/manage")}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
        >
          Upgrade Plan
        </button>
      </div>
    </div>
  );
};

export default LockedFeatureWrapper;
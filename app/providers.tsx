"use client";

import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { ClerkProvider } from "@clerk/nextjs";
import { ToastProvider } from "@heroui/toast";
import { FirebaseAuthProvider } from "@/components/providers/FirebaseAuthProvider";
import { UserTypeProvider } from "@/components/providers/UserTypeContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <UserTypeProvider>
      <HeroUIProvider>
        <ToastProvider
          placement="bottom-right"
          toastProps={{
            classNames: {
              base: "w-full max-w-sm sm:w-96 p-4 rounded-lg shadow-lg",
              title: "font-bold text-lg",
            },
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseAuthProvider>{children}</FirebaseAuthProvider>
        </ThemeProvider>
      </HeroUIProvider>
      </UserTypeProvider>
    </ClerkProvider>
  );
}

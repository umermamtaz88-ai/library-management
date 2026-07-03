"use client";

import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/hooks/useTheme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          className: "!bg-card !text-card-foreground !border !border-border !shadow-lg",
          duration: 4000,
        }}
      />
    </ThemeProvider>
  );
}

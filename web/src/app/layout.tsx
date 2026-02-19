import type { Metadata } from "next";
import "./globals.css";

// T037: Root layout with theme and error boundary

export const metadata: Metadata = {
  title: "Task Manager",
  description: "A comprehensive task management application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}

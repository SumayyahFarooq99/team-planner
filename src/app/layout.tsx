import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Planwise — Team Planner",
  description: "A calmer way to plan your personal and team work.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

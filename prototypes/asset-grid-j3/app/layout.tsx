import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./styles.css";

export const metadata: Metadata = {
  title: "AssetGrid J3 | NYXO Prototype",
  description: "Compare three ways to organize and upload chapter assets.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

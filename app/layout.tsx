import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HARSHGAMBIT // 3D Chessboard Portfolio",
  description: "Interactive 3D architectural portfolio of Harshvardhan Verma.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

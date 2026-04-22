import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "نبراس | تطبيق الخروج الذكي للطالبات",
  description: "نظام إلكتروني لإدارة طلبات خروج الطالبات",
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${cairo.variable} font-[family-name:var(--font-cairo)] antialiased`}
      >
        {children}
        <Toaster position="top-center" richColors toastOptions={{
          className: "!rounded-xl !shadow-lg !border-0",
        }} />
      </body>
    </html>
  );
}

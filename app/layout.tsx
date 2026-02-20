import "./globals.css";

export const metadata = {
  title: "AI Agent Logistic",
  description: "Chat-first аналитика Excel по доставке"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className="mx-auto max-w-[1400px] p-4">{children}</body>
    </html>
  );
}

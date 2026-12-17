import "@fontsource-variable/inter";
import "./style.css";
import "./bills.css";
export const metadata = { title: "Forma — Business workspace" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

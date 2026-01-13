import { useLocation } from "wouter";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/customers": "Customer Management",
  "/conversations": "Active Conversations",
  "/payments": "Transactions",
  "/settings": "System Settings",
};

export function Header() {
  const [location] = useLocation();
  
  // Simple check for base path to determine title
  const currentPath = Object.keys(pageTitles).find(path => location.startsWith(path)) || "/dashboard";
  const title = pageTitles[currentPath] || "Dashboard";

  return (
    <header className="flex h-20 items-center justify-between border-b border-border bg-background/50 backdrop-blur-xl px-8 sticky top-0 z-10">
      <div>
        <h2 className="text-2xl font-bold font-display text-foreground">{title}</h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary to-emerald-300 shadow-lg ring-2 ring-background" />
      </div>
    </header>
  );
}

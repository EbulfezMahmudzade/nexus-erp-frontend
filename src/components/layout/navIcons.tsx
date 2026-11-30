import type { NavItem } from "./navConfig";

const paths: Record<NavItem["icon"], string> = {
  receive: "M3 7l9-4 9 4-9 4-9-4zm0 0v10l9 4 9-4V7 M12 11v10",
  transfer: "M4 7h13l-3-3M20 17H7l3 3",
  count: "M9 11l2 2 4-4M5 5h14v14H5z",
  writeoff: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  retail: "M6 6h15l-2 9H8L6 6zm0 0L5 3H2 M8 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z",
  pos: "M3 9h18M6 13h4m4 0h4M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z",
  returns: "M9 14l-4-4 4-4M5 10h9a5 5 0 010 10h-1",
  products: "M4 6h16M4 6l1 14h14l1-14M4 6l2-3h12l2 3",
  categories: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  fifo: "M3 3v18h18M7 15l3-4 3 3 5-7",
  salesReport: "M4 20V10m6 10V4m6 16v-7",
};

export function NavIcon({ name, className }: { name: NavItem["icon"]; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" className={className} aria-hidden="true">
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/dashboard/transactions", label: "Tranzacții", icon: "📋" },
  { href: "/dashboard/upload", label: "Upload", icon: "📤" },
  { href: "/dashboard/banks", label: "Bănci", icon: "🏦" },
  { href: "/dashboard/categories", label: "Categorii", icon: "📁" },
  { href: "/dashboard/currencies", label: "Valute", icon: "💱" },
];

export default function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="w-52 bg-white border-r border-gray-200 flex-shrink-0 min-h-screen">
      <div className="p-4 border-b border-gray-100">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Vibe Budget</p>
      </div>
      <ul className="py-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-700 font-semibold border-r-2 border-teal-500"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

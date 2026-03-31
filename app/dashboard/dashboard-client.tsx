"use client";

/**
 * DASHBOARD CLIENT - Rezumat financiar
 *
 * EXPLICAȚIE:
 * Componenta principală a dashboard-ului.
 * Afișează statisticile financiare și navigația aplicației.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Stats {
  totalBalance: number;
  monthIncome: number;
  monthExpenses: number;
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function DashboardClient() {
  const router = useRouter();
  const { user, loading: authLoading, supabase } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch statistici după ce userul e autentificat
  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reports/stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError("Nu am putut încărca statisticile");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // Loading auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50 flex items-center justify-center">
        <p className="text-gray-600">Se încarcă...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">💰 Vibe Budget</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Bună, <span className="font-bold">{user?.email}</span>
            </span>
            <button
              onClick={handleLogout}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm px-4 py-2 rounded"
            >
              Ieși din cont
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Titlu */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Rezumat financiar
        </h2>

        {/* Carduri statistici */}
        {error && <div className="text-red-500 mb-4">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Total Sold */}
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Total Sold</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p
                className={`text-2xl font-bold ${
                  (stats?.totalBalance ?? 0) >= 0
                    ? "text-gray-900"
                    : "text-red-500"
                }`}
              >
                {formatAmount(stats?.totalBalance ?? 0)} RON
              </p>
            )}
          </div>

          {/* Venituri luna asta */}
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Venituri luna asta</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p className="text-2xl font-bold text-green-600">
                +{formatAmount(stats?.monthIncome ?? 0)} RON
              </p>
            )}
          </div>

          {/* Cheltuieli luna asta */}
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Cheltuieli luna asta</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p className="text-2xl font-bold text-red-500">
                -{formatAmount(stats?.monthExpenses ?? 0)} RON
              </p>
            )}
          </div>
        </div>

        {/* Navigație */}
        <h2 className="text-xl font-bold text-gray-900 mb-4">Meniu</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Tranzacții", icon: "📋", href: "/dashboard/transactions" },
            { label: "Bănci", icon: "🏦", href: "/dashboard/banks" },
            { label: "Categorii", icon: "📁", href: "/dashboard/categories" },
            { label: "Valute", icon: "💱", href: "/dashboard/currencies" },
            { label: "Upload", icon: "📤", href: "/dashboard/upload" },
            { label: "Rapoarte", icon: "📊", href: "/dashboard/reports" },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white shadow rounded-lg p-4 text-center opacity-50 cursor-not-allowed"
              title="În construcție"
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <p className="text-sm font-bold text-gray-700">{item.label}</p>
              <p className="text-xs text-gray-400 mt-1">În curând</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

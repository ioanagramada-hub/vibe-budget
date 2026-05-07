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
  const [userName, setUserName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchUserName();
    }
  }, [user]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reports/stats");
      const data = await res.json();
      setStats(data);
    } catch {
      setError("Nu am putut încărca statisticile");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserName = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const name = authUser?.user_metadata?.name || user?.email || "";
      setUserName(name);
    } catch {
      setUserName(user?.email || "");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50 flex items-center justify-center">
        <p className="text-gray-600">Se încarcă...</p>
      </div>
    );
  }

  const hasNoTransactions =
    !loading &&
    stats?.totalBalance === 0 &&
    stats?.monthIncome === 0 &&
    stats?.monthExpenses === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Bine ai venit, {userName}!
            </h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {error && <div className="text-red-500 mb-4">{error}</div>}

        {/* Carduri statistici */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500 mb-1">Sold Total</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p className={`text-3xl font-bold ${(stats?.totalBalance ?? 0) >= 0 ? "text-gray-900" : "text-red-500"}`}>
                {formatAmount(stats?.totalBalance ?? 0)}{" "}
                <span className="text-lg font-normal text-gray-500">RON</span>
              </p>
            )}
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500 mb-1">Venituri Luna Aceasta</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p className="text-3xl font-bold text-green-600">
                +{formatAmount(stats?.monthIncome ?? 0)}{" "}
                <span className="text-lg font-normal text-gray-500">RON</span>
              </p>
            )}
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500 mb-1">Cheltuieli Luna Aceasta</p>
            {loading ? (
              <p className="text-gray-400">Se încarcă...</p>
            ) : (
              <p className="text-3xl font-bold text-red-500">
                -{formatAmount(stats?.monthExpenses ?? 0)}{" "}
                <span className="text-lg font-normal text-gray-500">RON</span>
              </p>
            )}
          </div>
        </div>

        {/* Carduri navigație */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link href="/dashboard/banks" className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">🏦</div>
            <h3 className="font-bold text-gray-900 mb-1">Bănci</h3>
            <p className="text-sm text-gray-500">Gestionează băncile tale</p>
          </Link>

          <Link href="/dashboard/categories" className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">📁</div>
            <h3 className="font-bold text-gray-900 mb-1">Categorii</h3>
            <p className="text-sm text-gray-500">Categorii venituri și cheltuieli</p>
          </Link>

          <Link href="/dashboard/currencies" className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">💱</div>
            <h3 className="font-bold text-gray-900 mb-1">Valute</h3>
            <p className="text-sm text-gray-500">Administrează valutele</p>
          </Link>

          <Link href="/dashboard/transactions" className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">📋</div>
            <h3 className="font-bold text-gray-900 mb-1">Tranzacții</h3>
            <p className="text-sm text-gray-500">Istoricul tranzacțiilor tale</p>
          </Link>

          <Link href="/dashboard/upload" className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">📤</div>
            <h3 className="font-bold text-gray-900 mb-1">Upload</h3>
            <p className="text-sm text-gray-500">Importă extras bancar CSV / Excel</p>
          </Link>
        </div>

        {/* Mesaj informativ când nu există tranzacții */}
        {hasNoTransactions && (
          <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
            Nu ai încă tranzacții. Valorile de 0.00 RON sunt normale — vei adăuga tranzacții în lecțiile următoare.
          </div>
        )}
      </div>
    </div>
  );
}

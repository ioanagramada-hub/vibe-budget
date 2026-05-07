"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
}

const PRESETS = [
  { code: "RON", name: "Romanian Leu", symbol: "lei" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "GBP", name: "British Pound", symbol: "£" },
];

export default function CurrenciesClient() {
  const { user, loading: authLoading } = useAuth();
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state (custom)
  const [showForm, setShowForm] = useState(false);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formSymbol, setFormSymbol] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchCurrencies();
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchCurrencies = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/currencies");
      const data = await res.json();
      setCurrencies(data.currencies || []);
    } catch {
      setError("Nu am putut încărca valutele");
    } finally {
      setLoading(false);
    }
  };

  const hasCode = (code: string) => currencies.some((c) => c.code === code);

  const addPreset = async (preset: typeof PRESETS[0]) => {
    if (hasCode(preset.code)) return;
    try {
      const res = await fetch("/api/currencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preset),
      });
      if (res.ok) {
        await fetchCurrencies();
        showToast(`Valuta ${preset.code} a fost adăugată`);
      }
    } catch {
      setError("Nu am putut adăuga valuta");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const res = await fetch("/api/currencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: formCode, name: formName, symbol: formSymbol }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "A apărut o eroare");
        return;
      }

      await fetchCurrencies();
      showToast(`Valuta ${formCode} a fost adăugată`);
      setShowForm(false);
      setFormCode("");
      setFormName("");
      setFormSymbol("");
    } catch {
      setFormError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (currency: Currency) => {
    if (!confirm(`Ștergi valuta "${currency.code}"?`)) return;
    try {
      await fetch(`/api/currencies/${currency.id}`, { method: "DELETE" });
      await fetchCurrencies();
      showToast(`Valuta ${currency.code} a fost ștearsă`);
    } catch {
      setError("Nu am putut șterge valuta");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50 flex items-center justify-center">
        <p className="text-gray-600">Se încarcă...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-green-200 text-green-700 px-4 py-2 rounded-lg shadow flex items-center gap-2">
          <span className="text-green-500">✓</span> {toast}
        </div>
      )}

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Valute</h1>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Înapoi la Dashboard
          </Link>
        </div>

        {error && <div className="text-red-500 mb-4">{error}</div>}

        {/* Adaugă rapid */}
        <div className="bg-white shadow rounded-lg p-6 mb-4">
          <p className="font-bold text-gray-900 mb-4">Adaugă rapid</p>
          <div className="flex flex-wrap gap-3">
            {PRESETS.map((preset) => {
              const exists = hasCode(preset.code);
              return (
                <button
                  key={preset.code}
                  onClick={() => addPreset(preset)}
                  disabled={exists}
                  className={`px-4 py-2 rounded-full border-2 font-medium text-sm transition-colors ${
                    exists
                      ? "border-teal-500 bg-teal-500 text-white cursor-default"
                      : "border-gray-200 bg-white text-gray-700 hover:border-teal-400 hover:text-teal-600"
                  }`}
                >
                  {preset.code} ({preset.symbol})
                </button>
              );
            })}
          </div>
        </div>

        {/* Buton custom */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2 rounded mb-6 text-sm"
        >
          + Adaugă Valută Custom
        </button>

        {/* Form custom (expandabil) */}
        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex gap-3">
                <div className="w-24">
                  <label className="block text-sm text-gray-600 mb-1">Cod</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                    required
                    maxLength={5}
                    placeholder="MDL"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-sm text-gray-600 mb-1">Simbol</label>
                  <input
                    type="text"
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value)}
                    required
                    maxLength={5}
                    placeholder="L"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-gray-600 mb-1">Nume</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Moldovan Leu"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
              {formError && <p className="text-red-500 text-sm">{formError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded text-sm disabled:opacity-50"
                >
                  {formLoading ? "..." : "Adaugă"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm"
                >
                  Anulează
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tabel */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Se încarcă...</div>
          ) : currencies.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              Nu ai valute adăugate. Folosește butoanele de mai sus.
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Code</th>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Symbol</th>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Name</th>
                  <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {currencies.map((currency) => (
                  <tr key={currency.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-bold text-gray-900">{currency.code}</td>
                    <td className="px-4 py-3 text-gray-600">{currency.symbol}</td>
                    <td className="px-4 py-3 text-gray-600">{currency.name}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(currency)}
                        className="text-sm text-red-500 hover:underline"
                      >
                        Șterge
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

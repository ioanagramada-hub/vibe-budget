"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  bankId: string | null;
  categoryId: string | null;
  bankName: string | null;
  bankColor: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
}

interface Bank {
  id: string;
  name: string;
  color: string;
}

interface Category {
  id: string;
  name: string;
  type: string;
  icon: string;
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
}

export default function TransactionsClient() {
  const { user, loading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filtre
  const [search, setSearch] = useState("");
  const [filterBank, setFilterBank] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [formDate, setFormDate] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formCurrency, setFormCurrency] = useState("RON");
  const [formBankId, setFormBankId] = useState("");
  const [formCategoryId, setFormCategoryId] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [txRes, banksRes, catsRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/banks"),
        fetch("/api/categories"),
      ]);
      const txData = await txRes.json();
      const banksData = await banksRes.json();
      const catsData = await catsRes.json();
      setTransactions(txData.transactions || []);
      setBanks(banksData.banks || []);
      setCategories(catsData.categories || []);
    } catch {
      setError("Nu am putut încărca datele");
    } finally {
      setLoading(false);
    }
  };

  // Filtrare client-side
  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (search && !tx.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterBank && tx.bankId !== filterBank) return false;
      if (filterCategory && tx.categoryId !== filterCategory) return false;
      if (filterDateFrom && tx.date < filterDateFrom) return false;
      if (filterDateTo && tx.date > filterDateTo) return false;
      return true;
    });
  }, [transactions, search, filterBank, filterCategory, filterDateFrom, filterDateTo]);

  const hasFilters = search || filterBank || filterCategory || filterDateFrom || filterDateTo;

  const clearFilters = () => {
    setSearch("");
    setFilterBank("");
    setFilterCategory("");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  const today = new Date().toISOString().split("T")[0];

  const openAddForm = () => {
    setEditingTx(null);
    setFormDate(today);
    setFormDescription("");
    setFormAmount("");
    setFormCurrency("RON");
    setFormBankId("");
    setFormCategoryId("");
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (tx: Transaction) => {
    setEditingTx(tx);
    setFormDate(tx.date);
    setFormDescription(tx.description);
    setFormAmount(String(tx.amount));
    setFormCurrency(tx.currency);
    setFormBankId(tx.bankId || "");
    setFormCategoryId(tx.categoryId || "");
    setFormError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTx(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const url = editingTx ? `/api/transactions/${editingTx.id}` : "/api/transactions";
      const method = editingTx ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: formDate,
          description: formDescription,
          amount: Number(formAmount),
          currency: formCurrency,
          bankId: formBankId || null,
          categoryId: formCategoryId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "A apărut o eroare");
        return;
      }

      await fetchAll();
      showToast(editingTx ? "Tranzacția a fost actualizată" : "Tranzacția a fost adăugată");
      closeForm();
    } catch {
      setFormError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (tx: Transaction) => {
    if (!confirm(`Ștergi tranzacția "${tx.description}"?`)) return;
    try {
      await fetch(`/api/transactions/${tx.id}`, { method: "DELETE" });
      await fetchAll();
      showToast("Tranzacția a fost ștearsă");
    } catch {
      setError("Nu am putut șterge tranzacția");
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

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Tranzacții</h1>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Înapoi la Dashboard
          </Link>
        </div>

        {error && <div className="text-red-500 mb-4">{error}</div>}

        {/* Buton adaugă */}
        <button
          onClick={openAddForm}
          className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-5 py-2 rounded mb-6 text-sm"
        >
          + Adaugă Tranzacție
        </button>

        {/* Filtre */}
        <div className="bg-white shadow rounded-lg p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Căutare */}
            <div className="lg:col-span-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Caută după descriere..."
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            {/* Bancă */}
            <div>
              <select
                value={filterBank}
                onChange={(e) => setFilterBank(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="">Toate băncile</option>
                {banks.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Categorie */}
            <div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="">Toate categoriile</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>

            {/* Buton reset */}
            <div className="flex items-center">
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Resetează filtrele
                </button>
              )}
            </div>
          </div>

          {/* Date range */}
          <div className="flex gap-3 mt-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500 whitespace-nowrap">De la:</label>
              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500 whitespace-nowrap">Până la:</label>
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Număr rezultate */}
        {hasFilters && (
          <p className="text-sm text-gray-500 mb-2">
            {filtered.length} tranzacț{filtered.length === 1 ? "ie" : "ii"} găsite
          </p>
        )}

        {/* Tabel */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Se încarcă...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              {hasFilters
                ? "Nicio tranzacție nu corespunde filtrelor selectate."
                : "Nu ai tranzacții adăugate. Apasă butonul de mai sus."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal whitespace-nowrap">Dată</th>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Descriere</th>
                    <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal whitespace-nowrap">Sumă</th>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Bancă</th>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Categorie</th>
                    <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{tx.date}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">{tx.description}</td>
                      <td className="px-4 py-3 text-sm font-bold text-right whitespace-nowrap">
                        <span className={Number(tx.amount) >= 0 ? "text-green-600" : "text-red-500"}>
                          {Number(tx.amount) >= 0 ? "+" : "-"}
                          {formatAmount(Number(tx.amount))} {tx.currency}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {tx.bankName ? (
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: tx.bankColor || "#6366f1" }}
                            />
                            <span>{tx.bankName}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {tx.categoryName ? (
                          <span>{tx.categoryIcon} {tx.categoryName}</span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEditForm(tx)}
                          className="text-sm text-teal-600 hover:underline mr-4"
                        >
                          Editează
                        </button>
                        <button
                          onClick={() => handleDelete(tx)}
                          className="text-sm text-red-500 hover:underline"
                        >
                          Șterge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingTx ? "Editează tranzacția" : "Adaugă Tranzacție"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Data</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Descriere</label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  required
                  placeholder="ex: Salariu, Chirie, Mega Image"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm text-gray-600 mb-1">
                    Sumă <span className="text-gray-400">(+ venit, − cheltuială)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    required
                    placeholder="ex: 3000 sau -150.50"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-sm text-gray-600 mb-1">Valută</label>
                  <input
                    type="text"
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value.toUpperCase())}
                    maxLength={3}
                    placeholder="RON"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Bancă (opțional)</label>
                <select
                  value={formBankId}
                  onChange={(e) => setFormBankId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Fără bancă</option>
                  {banks.map((bank) => (
                    <option key={bank.id} value={bank.id}>{bank.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Categorie (opțional)</label>
                <select
                  value={formCategoryId}
                  onChange={(e) => setFormCategoryId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Fără categorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>

              {formError && <div className="text-red-500 text-sm">{formError}</div>}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded text-sm disabled:opacity-50"
                >
                  {formLoading ? "..." : editingTx ? "Salvează" : "Adaugă"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm"
                >
                  Anulează
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

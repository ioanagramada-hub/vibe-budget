"use client";

import { useState, useEffect } from "react";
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
    if (user) {
      fetchAll();
    }
  }, [user]);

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
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-500 hover:text-gray-700 text-sm">
              ← Dashboard
            </Link>
            <h1 className="text-xl font-bold text-gray-900">📋 Tranzacții</h1>
          </div>
          <button
            onClick={openAddForm}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded text-sm"
          >
            + Adaugă tranzacție
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {error && <div className="text-red-500 mb-4">{error}</div>}

        {/* Tabel tranzacții */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Se încarcă...</div>
          ) : transactions.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-lg mb-2">Nu ai tranzacții adăugate</p>
              <p className="text-sm">Apasă "+ Adaugă tranzacție" pentru a începe</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-bold text-gray-600">Data</th>
                    <th className="text-left px-4 py-3 text-sm font-bold text-gray-600">Descriere</th>
                    <th className="text-right px-4 py-3 text-sm font-bold text-gray-600">Sumă</th>
                    <th className="text-left px-4 py-3 text-sm font-bold text-gray-600">Bancă</th>
                    <th className="text-left px-4 py-3 text-sm font-bold text-gray-600">Categorie</th>
                    <th className="text-right px-4 py-3 text-sm font-bold text-gray-600">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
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
                            {tx.bankName}
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {tx.categoryName || <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditForm(tx)}
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Editează
                          </button>
                          <button
                            onClick={() => handleDelete(tx)}
                            className="text-sm text-red-500 hover:underline"
                          >
                            Șterge
                          </button>
                        </div>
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
              {editingTx ? "Editează tranzacția" : "Adaugă tranzacție nouă"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Descriere</label>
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
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Sumă <span className="font-normal text-gray-400">(+ venit, - cheltuială)</span>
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
                  <label className="block text-sm font-bold text-gray-700 mb-1">Valută</label>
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
                <label className="block text-sm font-bold text-gray-700 mb-1">Bancă (opțional)</label>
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
                <label className="block text-sm font-bold text-gray-700 mb-1">Categorie (opțional)</label>
                <select
                  value={formCategoryId}
                  onChange={(e) => setFormCategoryId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Fără categorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {formError && <div className="text-red-500 text-sm">{formError}</div>}

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded text-sm disabled:opacity-50"
                >
                  {formLoading ? "Se salvează..." : "Salvează"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

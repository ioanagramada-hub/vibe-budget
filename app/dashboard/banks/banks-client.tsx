"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Bank {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export default function BanksClient() {
  const { user, loading: authLoading } = useAuth();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState("#f59e0b");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchBanks();
  }, [user]);

  const fetchBanks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/banks");
      const data = await res.json();
      setBanks(data.banks || []);
    } catch {
      setError("Nu am putut încărca băncile");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (bank: Bank) => {
    setEditingBank(bank);
    setFormName(bank.name);
    setFormColor(bank.color || "#f59e0b");
    setFormError(null);
  };

  const cancelForm = () => {
    setEditingBank(null);
    setFormName("");
    setFormColor("#f59e0b");
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const url = editingBank ? `/api/banks/${editingBank.id}` : "/api/banks";
      const method = editingBank ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formName, color: formColor }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "A apărut o eroare");
        return;
      }

      await fetchBanks();
      cancelForm();
    } catch {
      setFormError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (bank: Bank) => {
    if (!confirm(`Ștergi banca "${bank.name}"?`)) return;
    try {
      await fetch(`/api/banks/${bank.id}`, { method: "DELETE" });
      await fetchBanks();
      if (editingBank?.id === bank.id) cancelForm();
    } catch {
      setError("Nu am putut șterge banca");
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
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Bănci</h1>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Înapoi la Dashboard
          </Link>
        </div>

        {error && <div className="text-red-500 mb-4">{error}</div>}

        {/* Form inline */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">
            {editingBank ? "Editează Bancă" : "Adaugă Bancă"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">Nume Bancă</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  placeholder="ex: ING, BCR, Revolut"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Culoare</label>
                <input
                  type="color"
                  value={formColor}
                  onChange={(e) => setFormColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                />
              </div>
              <button
                type="submit"
                disabled={formLoading}
                className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-5 py-2 rounded disabled:opacity-50"
              >
                {formLoading ? "..." : editingBank ? "Salvează" : "Adaugă"}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-5 py-2 rounded"
              >
                Anulează
              </button>
            </div>
            {formError && <p className="text-red-500 text-sm mt-2">{formError}</p>}
          </form>
        </div>

        {/* Tabel bănci */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Se încarcă...</div>
          ) : banks.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              Nu ai bănci adăugate. Completează formularul de mai sus.
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Culoare</th>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Nume</th>
                  <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {banks.map((bank) => (
                  <tr key={bank.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div
                        className="w-8 h-8 rounded-full"
                        style={{ backgroundColor: bank.color || "#f59e0b" }}
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{bank.name}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => startEdit(bank)}
                        className="text-sm text-teal-600 hover:underline mr-4"
                      >
                        Editează
                      </button>
                      <button
                        onClick={() => handleDelete(bank)}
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

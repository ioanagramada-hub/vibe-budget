"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Category {
  id: string;
  name: string;
  type: string;
  icon: string;
  isSystemCategory: boolean;
}

const POPULAR_EMOJIS = [
  "🍔", "🚗", "🏠", "💰", "🎮", "📱", "✈️", "🛒",
  "💊", "🎓", "🏋️", "🍕", "💳", "🐶", "🌴", "🎬",
  "⚡", "🎵", "👕", "🏥", "☕", "🎁", "🔧", "📚",
];

export default function CategoriesClient() {
  const { user, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<"income" | "expense">("expense");
  const [formIcon, setFormIcon] = useState("📁");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchCategories();
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      setError("Nu am putut încărca categoriile");
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingCat(null);
    setFormName("");
    setFormType("expense");
    setFormIcon("📁");
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (cat: Category) => {
    setEditingCat(cat);
    setFormName(cat.name);
    setFormType(cat.type as "income" | "expense");
    setFormIcon(cat.icon || "📁");
    setFormError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCat(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const url = editingCat ? `/api/categories/${editingCat.id}` : "/api/categories";
      const method = editingCat ? "PUT" : "POST";
      const body = editingCat
        ? { name: formName, icon: formIcon }
        : { name: formName, type: formType, icon: formIcon };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "A apărut o eroare");
        return;
      }

      await fetchCategories();
      showToast(editingCat ? `Categoria "${formName}" a fost actualizată` : `Categoria "${formName}" a fost adăugată`);
      closeForm();
    } catch {
      setFormError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (cat.isSystemCategory) return;
    if (!confirm(`Ștergi categoria "${cat.name}"?`)) return;

    try {
      const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchCategories();
        showToast(`Categoria "${cat.name}" a fost ștearsă`);
      }
    } catch {
      setError("Nu am putut șterge categoria");
    }
  };

  const expense = categories.filter((c) => c.type === "expense");
  const income = categories.filter((c) => c.type === "income");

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
          <h1 className="text-3xl font-bold text-gray-900">Categorii</h1>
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
          + Adaugă Categorie
        </button>

        {/* Secțiunea Cheltuieli */}
        <div className="mb-6">
          <p className="font-bold text-gray-900 mb-3">Cheltuieli</p>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-6 text-center text-gray-400">Se încarcă...</div>
            ) : expense.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                Nicio categorie de cheltuieli.
              </div>
            ) : (
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal w-12">Icon</th>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Nume</th>
                    <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {expense.map((cat) => (
                    <tr key={cat.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-xl">{cat.icon}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openEditForm(cat)}
                          className="text-sm text-teal-600 hover:underline mr-4"
                        >
                          Editează
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
                          disabled={cat.isSystemCategory}
                          className={`text-sm ${
                            cat.isSystemCategory
                              ? "text-gray-300 cursor-not-allowed"
                              : "text-red-500 hover:underline"
                          }`}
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

        {/* Secțiunea Venituri */}
        <div>
          <p className="font-bold text-gray-900 mb-3">Venituri</p>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-6 text-center text-gray-400">Se încarcă...</div>
            ) : income.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                Nicio categorie de venituri.
              </div>
            ) : (
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal w-12">Icon</th>
                    <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Nume</th>
                    <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {income.map((cat) => (
                    <tr key={cat.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-xl">{cat.icon}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openEditForm(cat)}
                          className="text-sm text-teal-600 hover:underline mr-4"
                        >
                          Editează
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
                          disabled={cat.isSystemCategory}
                          className={`text-sm ${
                            cat.isSystemCategory
                              ? "text-gray-300 cursor-not-allowed"
                              : "text-red-500 hover:underline"
                          }`}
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

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingCat ? "Editează categoria" : "Adaugă Categorie"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingCat && (
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Tip</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormType("expense")}
                      className={`px-4 py-2 rounded text-sm font-medium border-2 transition-colors ${
                        formType === "expense"
                          ? "border-teal-500 bg-teal-500 text-white"
                          : "border-gray-200 text-gray-700 hover:border-teal-400"
                      }`}
                    >
                      Cheltuială
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormType("income")}
                      className={`px-4 py-2 rounded text-sm font-medium border-2 transition-colors ${
                        formType === "income"
                          ? "border-teal-500 bg-teal-500 text-white"
                          : "border-gray-200 text-gray-700 hover:border-teal-400"
                      }`}
                    >
                      Venit
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm text-gray-600 mb-1">Nume categorie</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  placeholder={formType === "income" ? "ex: Salariu, Freelance" : "ex: Mâncare, Chirie"}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2">Icon</label>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl">{formIcon}</span>
                  <input
                    type="text"
                    value={formIcon}
                    onChange={(e) => setFormIcon(e.target.value)}
                    maxLength={4}
                    className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-teal-500"
                    placeholder="emoji"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {POPULAR_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormIcon(emoji)}
                      className={`text-xl p-1.5 rounded hover:bg-gray-100 transition-colors ${
                        formIcon === emoji ? "bg-teal-100 ring-2 ring-teal-400" : ""
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {formError && <div className="text-red-500 text-sm">{formError}</div>}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded text-sm disabled:opacity-50"
                >
                  {formLoading ? "..." : editingCat ? "Salvează" : "Adaugă"}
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

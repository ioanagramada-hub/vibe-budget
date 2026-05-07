"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Bank {
  id: string;
  name: string;
  color: string;
}

export default function UploadClient() {
  const { user, loading: authLoading } = useAuth();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) fetchBanks();
  }, [user]);

  const fetchBanks = async () => {
    try {
      const res = await fetch("/api/banks");
      const data = await res.json();
      setBanks(data.banks || []);
    } catch {
      // silently fail — banks list is optional for UI
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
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
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Upload Extras Bancar</h1>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Înapoi la Dashboard
          </Link>
        </div>

        {/* Banner informativ */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-5 py-4 mb-6 flex items-start gap-3">
          <span className="text-orange-400 text-xl mt-0.5">⏳</span>
          <div>
            <p className="font-bold text-orange-800 text-sm">În curând</p>
            <p className="text-orange-700 text-sm">
              Upload va fi funcțional în Săptămâna 5, Lecția 5.1
            </p>
          </div>
        </div>

        {/* Card upload */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <p className="font-bold text-gray-900 mb-4">Selectează fișierul</p>

          <div className="space-y-4">
            {/* File input */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Fișier CSV sau Excel (.csv, .xlsx, .xls)
              </label>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
              {selectedFile && (
                <p className="text-xs text-gray-500 mt-1">{selectedFile.name}</p>
              )}
            </div>

            {/* Dropdown bancă */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Bancă</label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="">Selectează banca...</option>
                {banks.map((bank) => (
                  <option key={bank.id} value={bank.id}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Buton upload */}
            <button
              onClick={() => alert("Upload va fi funcțional în Săptămâna 5, Lecția 5.1")}
              className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-2 rounded text-sm"
            >
              Upload
            </button>
          </div>
        </div>

        {/* Preview table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b">
            <p className="font-bold text-gray-900">Preview tranzacții</p>
            <p className="text-sm text-gray-400 mt-0.5">
              Tranzacțiile detectate vor apărea aici înainte de import
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Dată</th>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Descriere</th>
                  <th className="text-right px-4 py-3 text-sm text-gray-500 font-normal">Sumă</th>
                  <th className="text-left px-4 py-3 text-sm text-gray-500 font-normal">Categorie</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-gray-400 text-sm">
                    Niciun fișier selectat. Preview-ul va apărea după upload.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

/**
 * PAGINA DE REGISTER
 *
 * EXPLICAȚIE:
 * Formularul prin care utilizatorul își creează contul.
 * PAȘI:
 * 1. Supabase Auth creează userul în auth.users
 * 2. Server action createProfile() inserează în public.users
 * 3. Redirect la dashboard
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { createProfile } from "@/app/actions/create-profile";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = createClient();

      // PASUL 1: Creăm userul în Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name }, // Stocăm numele în metadata
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (!data.user) {
        setError("Nu am putut crea contul. Încearcă din nou.");
        return;
      }

      // PASUL 2: Creăm profilul în public.users
      const profileResult = await createProfile({
        id: data.user.id,
        email,
        name,
      });

      if (!profileResult.success) {
        setError("Contul a fost creat dar profilul nu a putut fi salvat.");
        return;
      }

      // PASUL 3: Dacă sesiunea e activă imediat → dashboard
      if (data.session) {
        router.push("/dashboard");
      } else {
        // Supabase cere confirmare email
        setMessage("Verifică email-ul pentru a confirma contul, apoi loghează-te.");
      }
    } catch (err) {
      setError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-orange-50 flex items-center justify-center">
      <div className="bg-white shadow rounded-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">💰 Vibe Budget</h1>
          <p className="text-gray-600 mt-2">Creează-ți contul</p>
        </div>

        {message ? (
          <div className="text-center space-y-4">
            <div className="text-4xl">📧</div>
            <p className="text-gray-700">{message}</p>
            <Link
              href="/login"
              className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded"
            >
              Mergi la Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Nume
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Numele tău"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@exemplu.com"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Parolă
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Minim 6 caractere"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            {error && <div className="text-red-500 text-sm">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? "Se creează contul..." : "Creează cont"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-600 mt-6">
          Ai deja cont?{" "}
          <Link href="/login" className="text-teal-600 font-bold hover:underline">
            Intră în cont
          </Link>
        </p>
      </div>
    </div>
  );
}

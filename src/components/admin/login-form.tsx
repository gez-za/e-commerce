"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError("Identifiants incorrects.");
        return;
      }
      if (!data.user) {
        setError("Connexion impossible. Réessayez.");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        setError("Ce compte n'a pas accès à l'administration.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Service indisponible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <p
          role="alert"
          className="mb-5 border border-accent bg-accent/10 px-4 py-3 text-[13px] font-semibold text-accent-deep"
        >
          {error}
        </p>
      )}

      <div>
        <label htmlFor="admin-email" className="field-label">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
          className="field"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="admin-password" className="field-label">
          Mot de passe
        </label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
          className="field"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn btn-dark btn-block mt-7"
      >
        {loading ? "Connexion..." : "Se connecter"}
      </button>

      <p className="mt-5 text-center text-[13px] text-grey">
        Mot de passe oublié ?{" "}
        <Link href="/contact" className="link-underline font-semibold text-black">
          Contactez-nous
        </Link>
      </p>
    </form>
  );
}

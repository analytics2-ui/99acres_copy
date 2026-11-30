"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/lib/types";

function SignupForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>(useSearchParams().get("role") === "builder" ? "builder" : "customer");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setErr("");
    const f = new FormData(e.currentTarget);
    const { data, error } = await createClient().auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: {
        data: {
          full_name: f.get("full_name"),
          phone: f.get("phone"),
          role,
          company_name: role === "builder" ? f.get("company_name") : null,
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setLoading(false);
    if (error) return setErr(error.message);
    if (data.session) { router.push("/dashboard"); router.refresh(); }
    else setMsg("Account created! Please check your email to confirm, then login.");
  }

  if (msg) return <div className="card mx-auto mt-16 max-w-md p-8 text-center text-green-700">{msg}</div>;

  return (
    <form onSubmit={onSubmit} className="card mx-auto mt-12 max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">Create account</h1>
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
        {(["customer", "builder"] as Role[]).map((r) => (
          <button type="button" key={r} onClick={() => setRole(r)}
            className={`rounded-md py-2 text-sm font-semibold ${role === r ? "bg-white shadow text-brand-600" : "text-gray-600"}`}>
            {r === "builder" ? "I'm a Builder" : "I'm a Buyer"}
          </button>
        ))}
      </div>
      <div><label className="label">Full name</label><input name="full_name" required className="input" /></div>
      {role === "builder" && (
        <div><label className="label">Company / Builder name</label><input name="company_name" required className="input" /></div>
      )}
      <div><label className="label">Phone</label><input name="phone" required className="input" /></div>
      <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Password</label><input name="password" type="password" minLength={6} required className="input" /></div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={loading} className="btn w-full">{loading ? "Creating…" : "Sign up"}</button>
      <p className="text-center text-sm text-gray-600">
        Already have an account? <Link href="/login" className="font-semibold text-brand-600">Login</Link>
      </p>
    </form>
  );
}

export default function SignupPage() {
  return <Suspense><SignupForm /></Suspense>;
}

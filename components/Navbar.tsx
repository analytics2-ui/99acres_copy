import Link from "next/link";
import { getUserWithProfile } from "@/lib/supabase/server";

export default async function Navbar() {
  const { user, profile } = await getUserWithProfile();

  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-extrabold text-brand-600">
          Prop<span className="text-gray-900">Nest</span>
        </Link>
        <div className="flex items-center gap-2 text-sm sm:gap-4">
          <Link href="/projects" className="font-medium text-gray-700 hover:text-brand-600">Browse Projects</Link>
          {user ? (
            <>
              <Link href="/dashboard" className="font-medium text-gray-700 hover:text-brand-600">
                {profile?.role === "builder" ? "Builder Dashboard" : "My Enquiries"}
              </Link>
              <form action="/auth/signout" method="post">
                <button className="btn-outline">Logout</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-outline">Login</Link>
              <Link href="/signup?role=builder" className="btn hidden sm:inline-flex">Post Project (Free)</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

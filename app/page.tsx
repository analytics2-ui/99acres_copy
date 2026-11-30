import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SearchBar from "@/components/SearchBar";
import ProjectCard from "@/components/ProjectCard";
import { CITIES, type Project } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*, profiles(full_name, company_name, phone)")
    .order("created_at", { ascending: false })
    .limit(8);
  const projects = (data ?? []) as Project[];

  return (
    <>
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 px-4 py-20 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-3xl font-extrabold sm:text-5xl">Find your dream home from trusted builders</h1>
          <p className="mt-3 text-brand-100">New launches, under-construction &amp; ready-to-move projects — direct from builders.</p>
          <div className="mt-8"><SearchBar /></div>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {CITIES.slice(0, 6).map((c) => (
              <Link key={c} href={`/projects?city=${c}`} className="rounded-full bg-white/15 px-3 py-1 text-sm hover:bg-white/25">{c}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Latest Projects</h2>
          <Link href="/projects" className="text-sm font-semibold text-brand-600">View all →</Link>
        </div>
        {projects.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((p) => <ProjectCard key={p.id} p={p} />)}
          </div>
        ) : (
          <p className="card p-8 text-center text-gray-500">No projects yet. Builders, <Link href="/signup?role=builder" className="text-brand-600 underline">post the first one</Link>!</p>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="card flex flex-col items-center justify-between gap-4 p-8 sm:flex-row">
          <div>
            <h3 className="text-xl font-bold">Are you a Builder / Developer?</h3>
            <p className="text-gray-600">List your projects for free and get direct enquiries from buyers.</p>
          </div>
          <Link href="/signup?role=builder" className="btn">Register as Builder</Link>
        </div>
      </section>
    </>
  );
}

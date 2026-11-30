import { createClient } from "@/lib/supabase/server";
import ProjectCard from "@/components/ProjectCard";
import SearchBar from "@/components/SearchBar";
import { STATUSES, type Project } from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = Record<string, string | undefined>;

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("projects")
    .select("*, profiles(full_name, company_name, phone)")
    .order(sp.sort === "price_asc" ? "min_price" : sp.sort === "price_desc" ? "min_price" : "created_at", {
      ascending: sp.sort === "price_asc",
    });

  if (sp.q) {
    const q = sp.q.replace(/[,%()]/g, " ").trim();
    if (q) query = query.or(`title.ilike.%${q}%,locality.ilike.%${q}%,city.ilike.%${q}%`);
  }
  if (sp.city) query = query.eq("city", sp.city);
  if (sp.type) query = query.eq("property_type", sp.type);
  if (sp.status) query = query.eq("status", sp.status);
  if (sp.bhk) query = query.ilike("bhk", `%${sp.bhk}%`);
  if (sp.min) query = query.gte("min_price", Number(sp.min) * 1e5);
  if (sp.max) query = query.lte("min_price", Number(sp.max) * 1e5);

  const { data, error } = await query.limit(60);
  const projects = (data ?? []) as Project[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <SearchBar defaults={sp} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <form className="card h-fit space-y-4 p-4" action="/projects">
          {["q", "city", "type"].map((k) => sp[k] && <input key={k} type="hidden" name={k} value={sp[k]} />)}
          <h3 className="font-semibold">Filters</h3>
          <div>
            <label className="label">Status</label>
            <select name="status" defaultValue={sp.status ?? ""} className="input">
              <option value="">Any</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">BHK</label>
            <select name="bhk" defaultValue={sp.bhk ?? ""} className="input">
              <option value="">Any</option>
              {["1", "2", "3", "4", "5"].map((b) => <option key={b} value={b}>{b} BHK</option>)}
            </select>
          </div>
          <div>
            <label className="label">Budget (₹ Lakh)</label>
            <div className="flex gap-2">
              <input name="min" type="number" placeholder="Min" defaultValue={sp.min} className="input" />
              <input name="max" type="number" placeholder="Max" defaultValue={sp.max} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Sort by</label>
            <select name="sort" defaultValue={sp.sort ?? ""} className="input">
              <option value="">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          <button className="btn w-full">Apply</button>
          <a href="/projects" className="block text-center text-sm text-gray-500 hover:underline">Clear all</a>
        </form>

        <div>
          <p className="mb-4 text-sm text-gray-600">{projects.length} project(s) found</p>
          {error && <p className="text-red-600">Error: {error.message}</p>}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => <ProjectCard key={p.id} p={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

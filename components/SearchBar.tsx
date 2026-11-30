import { CITIES, PROPERTY_TYPES } from "@/lib/types";

export default function SearchBar({ defaults = {} }: { defaults?: Record<string, string | undefined> }) {
  return (
    <form action="/projects" className="grid gap-2 rounded-xl bg-white p-3 shadow-lg sm:grid-cols-[1fr_160px_160px_auto]">
      <input name="q" defaultValue={defaults.q} placeholder="Search by project or locality…" className="input" />
      <select name="city" defaultValue={defaults.city ?? ""} className="input">
        <option value="">All Cities</option>
        {CITIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select name="type" defaultValue={defaults.type ?? ""} className="input">
        <option value="">All Types</option>
        {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
      </select>
      <button className="btn">Search</button>
    </form>
  );
}

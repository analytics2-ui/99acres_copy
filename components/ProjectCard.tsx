import Link from "next/link";
import type { Project } from "@/lib/types";
import { priceRange } from "@/lib/format";

export default function ProjectCard({ p }: { p: Project }) {
  const cover = p.images?.[0];
  return (
    <Link href={`/projects/${p.id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/3] bg-gray-100">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={p.title} className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">No image</div>
        )}
        <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-semibold text-gray-700">
          {p.status}
        </span>
      </div>
      <div className="space-y-1 p-4">
        <p className="text-lg font-bold text-gray-900">{priceRange(p.min_price, p.max_price)}</p>
        <h3 className="line-clamp-1 font-semibold text-gray-800">{p.title}</h3>
        <p className="line-clamp-1 text-sm text-gray-500">
          {[p.locality, p.city].filter(Boolean).join(", ")}
        </p>
        <p className="text-xs text-gray-500">
          {p.bhk ? `${p.bhk} · ` : ""}{p.property_type}
          {p.profiles?.company_name ? ` · by ${p.profiles.company_name}` : ""}
        </p>
      </div>
    </Link>
  );
}

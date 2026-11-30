import { notFound } from "next/navigation";
import { getUserWithProfile } from "@/lib/supabase/server";
import { priceRange } from "@/lib/format";
import type { Project } from "@/lib/types";
import EnquiryForm from "./EnquiryForm";
import Gallery from "./Gallery";

export const dynamic = "force-dynamic";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, profile } = await getUserWithProfile();
  const { data } = await supabase
    .from("projects")
    .select("*, profiles(full_name, company_name, phone)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const p = data as Project;

  const facts: [string, string | null | undefined][] = [
    ["Property Type", p.property_type],
    ["Configuration", p.bhk],
    ["Area", p.area_min ? `${p.area_min}${p.area_max ? ` – ${p.area_max}` : ""} sq.ft` : null],
    ["Status", p.status],
    ["Possession", p.possession_date ? new Date(p.possession_date).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : null],
    ["RERA ID", p.rera_id],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Gallery images={p.images ?? []} title={p.title} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-6">
            <h1 className="text-2xl font-bold">{p.title}</h1>
            <p className="text-gray-600">{[p.address, p.locality, p.city].filter(Boolean).join(", ")}</p>
            <p className="mt-3 text-2xl font-extrabold text-brand-600">{priceRange(p.min_price, p.max_price)}</p>
            {p.profiles?.company_name && (
              <p className="mt-1 text-sm text-gray-500">by <span className="font-semibold">{p.profiles.company_name}</span></p>
            )}
          </div>

          <div className="card grid grid-cols-2 gap-4 p-6 sm:grid-cols-3">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}>
                <p className="text-xs uppercase tracking-wide text-gray-500">{k}</p>
                <p className="font-semibold">{v}</p>
              </div>
            ))}
          </div>

          {p.description && (
            <div className="card p-6">
              <h2 className="mb-2 text-lg font-bold">About this project</h2>
              <p className="whitespace-pre-line text-gray-700">{p.description}</p>
            </div>
          )}

          {p.amenities?.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 text-lg font-bold">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {p.amenities.map((a) => (
                  <span key={a} className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">✓ {a}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <EnquiryForm
            projectId={p.id}
            defaultName={profile?.full_name ?? ""}
            defaultEmail={user?.email ?? ""}
            defaultPhone={profile?.phone ?? ""}
          />
        </aside>
      </div>
    </div>
  );
}

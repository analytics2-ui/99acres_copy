"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AMENITIES, CITIES, PROPERTY_TYPES, STATUSES, type Project } from "@/lib/types";

const MAX_IMAGES = 10;
const MAX_SIZE_MB = 5;

export default function ProjectForm({ userId, project }: { userId: string; project?: Project }) {
  const router = useRouter();
  const [existing, setExisting] = useState<string[]>(project?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    const tooBig = picked.find((f) => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (tooBig) return setErr(`${tooBig.name} is larger than ${MAX_SIZE_MB}MB`);
    setErr("");
    setFiles((prev) => [...prev, ...picked].slice(0, MAX_IMAGES - existing.length));
    e.target.value = "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setErr("");
    const supabase = createClient();
    const f = new FormData(e.currentTarget);

    try {
      // 1) Images direct Supabase Storage e upload (Vercel body-limit er jhamela nei)
      const uploaded: string[] = [];
      for (const file of files) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("project-images").upload(path, file, { contentType: file.type });
        if (error) throw error;
        uploaded.push(supabase.storage.from("project-images").getPublicUrl(path).data.publicUrl);
      }

      const num = (k: string) => (f.get(k) ? Number(f.get(k)) : null);
      const payload = {
        builder_id: userId,
        title: String(f.get("title")),
        description: String(f.get("description") || "") || null,
        city: String(f.get("city")),
        locality: String(f.get("locality") || "") || null,
        address: String(f.get("address") || "") || null,
        property_type: String(f.get("property_type")),
        bhk: String(f.get("bhk") || "") || null,
        min_price: Number(f.get("min_price")) * 1e5,
        max_price: num("max_price") != null ? Number(f.get("max_price")) * 1e5 : null,
        area_min: num("area_min"),
        area_max: num("area_max"),
        status: String(f.get("status")),
        rera_id: String(f.get("rera_id") || "") || null,
        possession_date: String(f.get("possession_date") || "") || null,
        amenities: f.getAll("amenities").map(String),
        images: [...existing, ...uploaded],
      };

      // 2) Database e save
      const { data, error } = project
        ? await supabase.from("projects").update(payload).eq("id", project.id).select("id").single()
        : await supabase.from("projects").insert(payload).select("id").single();
      if (error) throw error;

      // 3) Edit e jei purono image remove kora hoyeche, storage theke delete
      if (project) {
        const removed = project.images.filter((u) => !existing.includes(u));
        const paths = removed.map((u) => u.split("/project-images/")[1]).filter(Boolean);
        if (paths.length) await supabase.storage.from("project-images").remove(paths);
      }

      router.push(`/projects/${data.id}`);
      router.refresh();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e));
      setLoading(false);
    }
  }

  const lakh = (n: number | null | undefined) => (n ? n / 1e5 : undefined);

  return (
    <form onSubmit={onSubmit} className="card space-y-6 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Project name *</label>
          <input name="title" required defaultValue={project?.title} className="input" placeholder="e.g. Green Valley Residency" />
        </div>
        <div>
          <label className="label">City *</label>
          <input name="city" required list="cities" defaultValue={project?.city} className="input" />
          <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div>
          <label className="label">Locality</label>
          <input name="locality" defaultValue={project?.locality ?? ""} className="input" placeholder="e.g. New Town" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Full address</label>
          <input name="address" defaultValue={project?.address ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Property type *</label>
          <select name="property_type" defaultValue={project?.property_type ?? "Apartment"} className="input">
            {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Configuration (BHK)</label>
          <input name="bhk" defaultValue={project?.bhk ?? ""} className="input" placeholder="e.g. 2, 3 BHK" />
        </div>
        <div>
          <label className="label">Starting price (₹ Lakh) *</label>
          <input name="min_price" type="number" step="0.01" required defaultValue={lakh(project?.min_price)} className="input" placeholder="45" />
        </div>
        <div>
          <label className="label">Max price (₹ Lakh)</label>
          <input name="max_price" type="number" step="0.01" defaultValue={lakh(project?.max_price)} className="input" placeholder="90" />
        </div>
        <div>
          <label className="label">Area min (sq.ft)</label>
          <input name="area_min" type="number" defaultValue={project?.area_min ?? undefined} className="input" />
        </div>
        <div>
          <label className="label">Area max (sq.ft)</label>
          <input name="area_max" type="number" defaultValue={project?.area_max ?? undefined} className="input" />
        </div>
        <div>
          <label className="label">Status *</label>
          <select name="status" defaultValue={project?.status ?? "Under Construction"} className="input">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Possession date</label>
          <input name="possession_date" type="date" defaultValue={project?.possession_date ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">RERA ID</label>
          <input name="rera_id" defaultValue={project?.rera_id ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Description</label>
          <textarea name="description" rows={5} defaultValue={project?.description ?? ""} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Amenities</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AMENITIES.map((a) => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="amenities" value={a} defaultChecked={project?.amenities?.includes(a)} /> {a}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Photos (max {MAX_IMAGES}, {MAX_SIZE_MB}MB each)</label>
        <input type="file" accept="image/*" multiple onChange={onPickFiles} className="block text-sm" />
        <div className="mt-3 flex flex-wrap gap-3">
          {existing.map((src) => (
            <div key={src} className="relative h-24 w-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full rounded-lg object-cover" />
              <button type="button" onClick={() => setExisting((x) => x.filter((s) => s !== src))}
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">✕</button>
            </div>
          ))}
          {files.map((file, i) => (
            <div key={i} className="relative h-24 w-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={URL.createObjectURL(file)} alt="" className="h-full w-full rounded-lg object-cover" />
              <button type="button" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">✕</button>
            </div>
          ))}
        </div>
      </div>

      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="flex gap-3">
        <button disabled={loading} className="btn">{loading ? "Saving…" : project ? "Save Changes" : "Publish Project"}</button>
        <button type="button" onClick={() => router.back()} className="btn-outline">Cancel</button>
      </div>
    </form>
  );
}

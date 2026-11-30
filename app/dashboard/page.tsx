import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserWithProfile } from "@/lib/supabase/server";
import { priceRange } from "@/lib/format";
import type { Enquiry, Project } from "@/lib/types";
import { deleteProject } from "./actions";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const { supabase, user, profile } = await getUserWithProfile();
  if (!user) redirect("/login");

  const { data: enq } = await supabase
    .from("enquiries")
    .select("*, projects(title)")
    .order("created_at", { ascending: false })
    .limit(100);
  const enquiries = (enq ?? []) as Enquiry[];

  if (profile?.role !== "builder") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">My Enquiries</h1>
        {enquiries.length ? (
          <div className="space-y-3">
            {enquiries.map((e) => (
              <Link key={e.id} href={`/projects/${e.project_id}`} className="card block p-4 hover:shadow-md">
                <p className="font-semibold">{e.projects?.title}</p>
                <p className="text-sm text-gray-500">{new Date(e.created_at).toLocaleString("en-IN")}</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="card p-8 text-center text-gray-500">
            You haven&apos;t enquired yet. <Link href="/projects" className="text-brand-600 underline">Browse projects</Link>
          </p>
        )}
      </div>
    );
  }

  const { data: proj } = await supabase
    .from("projects").select("*").eq("builder_id", user.id).order("created_at", { ascending: false });
  const projects = (proj ?? []) as Project[];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{profile.company_name || "Builder"} Dashboard</h1>
          <p className="text-gray-600">{projects.length} projects · {enquiries.length} enquiries</p>
        </div>
        <Link href="/dashboard/new" className="btn">+ Upload New Project</Link>
      </div>

      <section className="card overflow-x-auto">
        <h2 className="border-b p-4 text-lg font-bold">My Projects</h2>
        {projects.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr><th className="p-3">Project</th><th className="p-3">City</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="p-3 font-medium"><Link href={`/projects/${p.id}`} className="hover:text-brand-600">{p.title}</Link></td>
                  <td className="p-3">{p.city}</td>
                  <td className="p-3">{priceRange(p.min_price, p.max_price)}</td>
                  <td className="p-3">{p.status}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/dashboard/edit/${p.id}`} className="btn-outline px-3 py-1">Edit</Link>
                      <form action={deleteProject}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="rounded-lg border border-red-200 px-3 py-1 font-semibold text-red-600 hover:bg-red-50">Delete</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-8 text-center text-gray-500">No projects yet — upload your first one!</p>
        )}
      </section>

      <section className="card overflow-x-auto">
        <h2 className="border-b p-4 text-lg font-bold">Customer Enquiries (Leads)</h2>
        {enquiries.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr><th className="p-3">Date</th><th className="p-3">Project</th><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">Email</th><th className="p-3">Message</th></tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id} className="border-t align-top">
                  <td className="whitespace-nowrap p-3">{new Date(e.created_at).toLocaleDateString("en-IN")}</td>
                  <td className="p-3">{e.projects?.title}</td>
                  <td className="p-3 font-medium">{e.name}</td>
                  <td className="p-3"><a href={`tel:${e.phone}`} className="text-brand-600">{e.phone}</a></td>
                  <td className="p-3">{e.email}</td>
                  <td className="max-w-xs p-3 text-gray-600">{e.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-8 text-center text-gray-500">No enquiries yet.</p>
        )}
      </section>
    </div>
  );
}

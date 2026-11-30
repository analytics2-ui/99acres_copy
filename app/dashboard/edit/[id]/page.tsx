import { notFound, redirect } from "next/navigation";
import { getUserWithProfile } from "@/lib/supabase/server";
import ProjectForm from "@/components/ProjectForm";
import type { Project } from "@/lib/types";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getUserWithProfile();
  if (!user) redirect("/login");
  const { data } = await supabase.from("projects").select("*").eq("id", id).eq("builder_id", user.id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Edit Project</h1>
      <ProjectForm userId={user.id} project={data as Project} />
    </div>
  );
}

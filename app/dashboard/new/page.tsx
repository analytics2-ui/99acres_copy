import { redirect } from "next/navigation";
import { getUserWithProfile } from "@/lib/supabase/server";
import ProjectForm from "@/components/ProjectForm";

export default async function NewProject() {
  const { user, profile } = await getUserWithProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "builder") redirect("/dashboard");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Upload New Project</h1>
      <ProjectForm userId={user.id} />
    </div>
  );
}

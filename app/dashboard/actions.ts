"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deleteProject(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: project } = await supabase.from("projects").select("images").eq("id", id).eq("builder_id", user.id).single();
  if (project?.images?.length) {
    const marker = "/project-images/";
    const paths = project.images.map((u: string) => u.split(marker)[1]).filter(Boolean);
    if (paths.length) await supabase.storage.from("project-images").remove(paths);
  }
  await supabase.from("projects").delete().eq("id", id).eq("builder_id", user.id);
  revalidatePath("/dashboard");
}

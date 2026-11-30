"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function EnquiryForm(props: { projectId: string; defaultName: string; defaultEmail: string; defaultPhone: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const f = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.from("enquiries").insert({
      project_id: props.projectId,
      name: String(f.get("name")),
      phone: String(f.get("phone")),
      email: String(f.get("email") || "") || null,
      message: String(f.get("message") || "") || null,
    });
    if (error) { setErr(error.message); setStatus("error"); } else setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="card p-6 text-center">
        <p className="text-lg font-bold text-green-600">✓ Enquiry sent!</p>
        <p className="mt-1 text-sm text-gray-600">The builder will contact you shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-3 p-6">
      <h3 className="text-lg font-bold">Contact Builder</h3>
      <input name="name" required defaultValue={props.defaultName} placeholder="Your name" className="input" />
      <input name="phone" required pattern="[0-9+ ]{10,15}" defaultValue={props.defaultPhone} placeholder="Phone number" className="input" />
      <input name="email" type="email" defaultValue={props.defaultEmail} placeholder="Email (optional)" className="input" />
      <textarea name="message" rows={3} placeholder="I'm interested in this project…" className="input" />
      {status === "error" && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={status === "sending"} className="btn w-full">
        {status === "sending" ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/waitlist")({
  head: () => ({ meta: [
    { title: "Join the LightGrab waitlist — Oron" },
    { name: "description", content: "Sign up for LightGrab launch updates for Oron, Akwa Ibom." },
    { property: "og:title", content: "Join the LightGrab waitlist" },
    { property: "og:description", content: "Get LightGrab launch updates for Oron." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Waitlist,
});

const schema = z.object({
  full_name: z.string().trim().min(1, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().min(3, "Enter a phone number.").max(40),
  state: z.string().trim().min(1, "Enter your state.").max(120),
  lga: z.string().trim().min(1, "Enter your local government area.").max(120),
});

function Waitlist() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = schema.safeParse(Object.fromEntries(formData.entries()));
    if (!values.success) {
      toast.error(values.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.from("intake_submissions").insert({
      application_type: "waitlist",
      full_name: values.data.full_name,
      email: values.data.email,
      phone: values.data.phone,
      state: values.data.state,
      lga: values.data.lga,
    });
    setBusy(false);
    if (error) {
      toast.error("We couldn’t save your details. Please try again.");
      return;
    }
    setSent(true);
  }

  return (
    <div>
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <p className="eyebrow">LightGrab · Oron</p>
        <h1 className="mt-3 text-4xl font-semibold">Get launch updates</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Leave your details and we’ll keep you informed as LightGrab prepares to serve Oron.</p>
        {sent ? (
          <div role="status" className="rule-top mt-8 py-6">
            <h2 className="text-xl font-semibold">You’re on the list.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Thank you for your interest in LightGrab.</p>
            <Link to="/" className="mt-5 inline-block text-sm font-medium underline underline-offset-4">Back to LightGrab</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="rule-top mt-8 grid max-w-2xl gap-5 pt-6 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" autoComplete="name" maxLength={120} required /></div>
            <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" autoComplete="email" maxLength={255} required /></div>
            <div className="space-y-2"><Label htmlFor="phone">Phone number</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required /></div>
            <div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" name="state" autoComplete="address-level1" maxLength={120} required /></div>
            <div className="space-y-2"><Label htmlFor="lga">Local Government Area (LGA)</Label><Input id="lga" name="lga" autoComplete="address-level2" maxLength={120} required /></div>
            <div className="sm:col-span-2"><Button type="submit" variant="signal" disabled={busy}>{busy ? "Joining…" : "Join the waitlist"}</Button></div>
          </form>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
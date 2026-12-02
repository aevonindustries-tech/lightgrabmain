import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ErrorNote, Loading, PageTitle } from "@/components/app-shell";
import { hasPerm, requireRole, useMe } from "@/lib/session";
import { settingsQuery } from "@/lib/settings";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: () => requireRole(["admin", "super_admin"]),
  head: () => ({ meta: [
    { title: "Administration — LightGrab" },
    { name: "description", content: "Review LightGrab waitlist entries and partner applications, and manage the public countdown." },
    { property: "og:title", content: "Administration — LightGrab" },
    { property: "og:description", content: "Review LightGrab sign-ups and manage launch settings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Admin,
});

type IntakeFilter = "all" | "waitlist" | "runner" | "courier";
const statusChoices = ["new", "reviewed", "accepted", "declined"] as const;

function Admin() {
  const { data: me } = useMe();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<IntakeFilter>("all");
  const [savingCountdown, setSavingCountdown] = useState(false);
  const canManageWaitlist = hasPerm(me, "manage_users");
  const canManagePartners = hasPerm(me, "manage_partners");
  const canReadApplications = canManageWaitlist || canManagePartners;
  const canManageSettings = hasPerm(me, "manage_settings");
  const settings = useQuery(settingsQuery);
  const submissions = useQuery({
    queryKey: ["admin-intake", filter],
    enabled: canReadApplications,
    queryFn: async () => {
      let request = supabase.from("intake_submissions").select("*").order("created_at", { ascending: false });
      if (filter !== "all") request = request.eq("application_type", filter);
      const { data, error } = await request;
      if (error) throw error;
      return data;
    },
  });

  async function updateStatus(submissionId: string, status: (typeof statusChoices)[number]) {
    const { error } = await supabase.rpc("admin_update_intake_status", { _submission: submissionId, _status: status });
    if (error) {
      toast.error("We couldn’t update this entry. Check your account permissions.");
      return;
    }
    toast.success("Entry updated");
    await queryClient.invalidateQueries({ queryKey: ["admin-intake"] });
  }

  async function updateCountdown(enabled: boolean) {
    setSavingCountdown(true);
    const { error } = await supabase.rpc("admin_update_countdown", { _enabled: enabled });
    setSavingCountdown(false);
    if (error) {
      toast.error("We couldn’t update the countdown.");
      return;
    }
    toast.success(enabled ? "Countdown enabled" : "Countdown hidden");
    await queryClient.invalidateQueries({ queryKey: ["platform_settings"] });
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
  }

  return (
    <div className="min-h-screen">
      <header className="rule-bottom bg-background">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Wordmark to="/admin" />
          <span className="eyebrow hidden sm:inline">Administration</span>
          <Button type="button" variant="ghost" className="ml-auto" onClick={signOut}>Sign out</Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <PageTitle eyebrow="LightGrab · Private" title="Waitlist & applications" />
        <section className="rule-top py-6">
          <h2 className="text-xl font-semibold">Launch countdown</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">This only controls the countdown. The LightGrab page stays available when it’s off.</p>
          {canManageSettings ? (
            <div className="mt-4 flex items-center gap-3">
              <Switch id="countdown-enabled" checked={settings.data?.countdown_enabled ?? false} disabled={savingCountdown || settings.isLoading} onCheckedChange={(checked) => void updateCountdown(checked)} />
              <label htmlFor="countdown-enabled" className="text-sm">{settings.data?.countdown_enabled ? "Countdown is on" : "Countdown is off"}</label>
            </div>
          ) : <p className="mt-4 text-sm text-muted-foreground">You don’t have permission to change this setting.</p>}
          {settings.error && <div className="mt-4"><ErrorNote error={settings.error} /></div>}
        </section>

        <section className="rule-top py-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">New entries</h2>
              <p className="mt-1 text-sm text-muted-foreground">Review customer waitlist requests and independent runner and courier applications.</p>
            </div>
            <div className="w-48">
              <Select value={filter} onValueChange={(value) => setFilter(value as IntakeFilter)}>
                <SelectTrigger aria-label="Filter entries"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All entries</SelectItem>
                  <SelectItem value="waitlist">Waitlist</SelectItem>
                  <SelectItem value="runner">Runners</SelectItem>
                  <SelectItem value="courier">Couriers</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {!canReadApplications ? (
            <p className="mt-6 text-sm text-muted-foreground">Your account does not have permission to review these entries.</p>
          ) : submissions.isLoading ? <Loading label="Loading entries" />
            : submissions.error ? <ErrorNote error={submissions.error} />
              : !submissions.data?.length ? <p className="mt-6 border-y border-border py-8 text-sm text-muted-foreground">No entries yet.</p>
                : (
                  <ul className="rule-top mt-6">
                    {submissions.data.map((entry) => (
                      <li key={entry.id} className="ledger-row grid gap-4 py-5 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_8rem_10rem] md:items-center">
                        <div>
                          <p className="font-medium">{entry.full_name}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{entry.email} · {entry.phone}</p>
                        </div>
                        <div className="text-sm">
                          <p>{entry.state} · {entry.lga}</p>
                          <p className="mt-1 text-xs capitalize text-muted-foreground">{entry.application_type} · {new Date(entry.created_at).toLocaleDateString("en-NG")}</p>
                        </div>
                        <span className="text-sm capitalize text-muted-foreground">{entry.status}</span>
                        {(entry.application_type === "waitlist" ? canManageWaitlist : canManagePartners) ? (
                          <Select value={entry.status} onValueChange={(status) => {
                            if (statusChoices.some((choice) => choice === status) && status !== "new") void updateStatus(entry.id, status as Exclude<(typeof statusChoices)[number], "new">);
                          }}>
                            <SelectTrigger aria-label={`Update status for ${entry.full_name}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {statusChoices.map((status) => <SelectItem key={status} value={status}>{status[0]?.toUpperCase()}{status.slice(1)}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        ) : <span className="text-xs text-muted-foreground">View only</span>}
                      </li>
                    ))}
                  </ul>
                )}
        </section>
      </main>
    </div>
  );
}
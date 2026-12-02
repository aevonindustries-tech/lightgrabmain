import { createFileRoute } from "@tanstack/react-router";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "Become a runner or courier — LightGrab Oron" },
      { name: "description", content: "Explore independent Market Runner and Courier opportunities with LightGrab in Oron." },
      { property: "og:title", content: "Become a runner or courier — LightGrab" },
      { property: "og:description", content: "Join LightGrab as a Market Runner or Courier in Oron." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Partners,
});

function Partners() {
  return (
    <div>
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <p className="eyebrow">Partners</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold">Work with LightGrab in Oron</h1>
        <div className="rule-top mt-10 grid gap-10 pt-8 md:grid-cols-2">
          <section>
            <h2 className="text-xl font-semibold">Market runners</h2>
            <p className="mt-2 text-sm text-muted-foreground">Buy and prepare items in the market against an itemised list, record what's unavailable and propose substitutes.</p>
            <Button asChild variant="signal" className="mt-5"><a href="https://runner.lightgrab.store" target="_blank" rel="noopener noreferrer">Become a runner</a></Button>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Couriers</h2>
            <p className="mt-2 text-sm text-muted-foreground">Collect packed orders and deliver them, confirming each delivery with the customer's code.</p>
            <Button asChild variant="signal" className="mt-5"><a href="https://courier.lightgrab.store" target="_blank" rel="noopener noreferrer">Become a courier</a></Button>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

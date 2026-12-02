import { Link } from "@tanstack/react-router";
import logo from "@/assets/lightgrab-logo.png.asset.json";

export function Wordmark({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2 font-display text-xl font-bold text-foreground">
      <img src={logo.url} alt="" aria-hidden="true" width={36} height={36} className="size-9 shrink-0 object-contain" />
      LightGrab
    </Link>
  );
}

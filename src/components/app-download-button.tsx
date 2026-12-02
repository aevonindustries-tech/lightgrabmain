import { Apple, ChevronDown, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppDownloadButton({ label = "Start a shopping list" }: { label?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="signal" className="h-11 px-6">
          {label}
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Choose your store</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="flex min-h-11 justify-between gap-3">
          <span className="flex items-center gap-2"><Smartphone aria-hidden="true" /> Download on Play Store</span>
          <span className="text-xs text-muted-foreground">Coming soon</span>
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="flex min-h-11 justify-between gap-3">
          <span className="flex items-center gap-2"><Apple aria-hidden="true" /> Download on App Store</span>
          <span className="text-xs text-muted-foreground">Coming soon</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
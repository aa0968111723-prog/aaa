import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        town: "border-zone-town/30 bg-zone-town/15 text-zone-town",
        jin: "border-zone-jin/30 bg-zone-jin/15 text-zone-jin",
        water: "border-zone-water/40 bg-lemon/70 text-muted",
        tian: "border-zone-tian/30 bg-zone-tian/15 text-zone-tian",
        mute: "border-line bg-surface text-muted",
      },
    },
    defaultVariants: { tone: "mute" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone, className }))} {...props} />;
}

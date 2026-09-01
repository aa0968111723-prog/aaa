import * as React from "react";
import { Drawer as Vaul } from "vaul";
import { cn } from "@/lib/utils";

export function Drawer({
  shouldScaleBackground = false,
  ...props
}: React.ComponentProps<typeof Vaul.Root>) {
  return <Vaul.Root shouldScaleBackground={shouldScaleBackground} {...props} />;
}

export const DrawerTrigger = Vaul.Trigger;
export const DrawerPortal = Vaul.Portal;
export const DrawerClose = Vaul.Close;

export function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof Vaul.Overlay>) {
  return <Vaul.Overlay className={cn("fixed inset-0 z-[2000] bg-ink/40", className)} {...props} />;
}

export function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Vaul.Content>) {
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <Vaul.Content
        className={cn(
          "fixed inset-x-0 bottom-0 z-[2001] mt-24 flex h-[min(88dvh,680px)] flex-col rounded-t-3xl border border-line bg-surface outline-none",
          className,
        )}
        {...props}
      >
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-line md:hidden" />
        {children}
      </Vaul.Content>
    </DrawerPortal>
  );
}

export function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-1 px-5 pb-3 pt-4", className)} {...props} />;
}

export function DrawerTitle({ className, ...props }: React.ComponentProps<typeof Vaul.Title>) {
  return <Vaul.Title className={cn("font-display text-lg text-ink", className)} {...props} />;
}

export function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof Vaul.Description>) {
  return <Vaul.Description className={cn("text-sm text-muted", className)} {...props} />;
}

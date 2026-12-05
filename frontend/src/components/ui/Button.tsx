import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "sun" | "outline-light";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2 hover:shadow-chip",
  secondary: "bg-surface text-ink ring-1 ring-inset ring-line-strong hover:ring-ink-2/50 hover:shadow-chip",
  ghost: "text-ink-2 hover:bg-sunken",
  // Used on the blue brand band: dark text on sun yellow.
  sun: "bg-sun text-ink hover:shadow-float",
  "outline-light": "text-white ring-1 ring-inset ring-white/60 hover:bg-white/10",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 max-md:min-h-11 gap-1.5 px-3 text-[13px] rounded-sm",
  md: "min-h-[38px] max-md:min-h-11 gap-2 px-4 text-sm rounded-sm",
  lg: "min-h-12 gap-2.5 px-6 text-[15px] rounded-sm",
};

const ICON_SIZE: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 };

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  /** Put the icon after the label, e.g. an arrow. */
  iconAfter?: boolean;
  children: ReactNode;
  className?: string;
}

type ButtonProps = CommonProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof CommonProps> & { href?: undefined };
type LinkProps = CommonProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof CommonProps | "href"> & { href: string };

export function Button(props: ButtonProps | LinkProps) {
  const { variant = "primary", size = "md", icon: Icon, iconAfter = false, children, className, ...rest } = props;
  const classes = cn(
    "btn inline-flex shrink-0 items-center justify-center font-semibold leading-5 whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  const icon = Icon ? <Icon aria-hidden="true" size={ICON_SIZE[size]} strokeWidth={2} /> : null;
  const content = (
    <>
      {!iconAfter && icon}
      {children}
      {iconAfter && icon}
    </>
  );

  if (typeof rest.href === "string") {
    const { href, ...linkRest } = rest as Omit<LinkProps, keyof CommonProps>;
    return (
      <Link href={href} className={classes} data-variant={variant} {...linkRest}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonRest } = rest as Omit<ButtonProps, keyof CommonProps>;
  return (
    <button type={type} className={classes} data-variant={variant} {...buttonRest}>
      {content}
    </button>
  );
}

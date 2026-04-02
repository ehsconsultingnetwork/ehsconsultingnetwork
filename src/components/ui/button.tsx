import { forwardRef } from "react";

type ButtonVariant = "primary" | "outline" | "ghost" | "nav" | "submit";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  arrow?: boolean;
  children?: React.ReactNode;
  className?: string;
}

interface ButtonAsButton extends ButtonBaseProps {
  href?: undefined;
}

interface ButtonAsAnchor extends ButtonBaseProps {
  href: string;
  target?: string;
  rel?: string;
}

type ButtonProps = (ButtonAsButton & React.ButtonHTMLAttributes<HTMLButtonElement>) |
  (ButtonAsAnchor & React.AnchorHTMLAttributes<HTMLAnchorElement>);

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-amber text-white hover:shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:-translate-y-px",
  outline:
    "bg-transparent border border-[rgba(0,0,0,0.1)] text-text-primary hover:border-border-hover hover:bg-glow",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary",
  nav:
    "bg-aqua text-white hover:bg-aqua-bright",
  submit:
    "w-full bg-amber text-white font-display font-bold",
};

const baseStyles =
  "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm transition-all duration-200 cursor-pointer";

export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(function Button(props, ref) {
  const { variant = "primary", arrow, children, className = "", ...rest } = props;

  const classes = [baseStyles, variantStyles[variant], className].join(" ");
  const content = (
    <>
      {children}
      {arrow && <span aria-hidden="true">→</span>}
    </>
  );

  if ("href" in props && props.href !== undefined) {
    const { href, target, rel, ...anchorRest } = rest as React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; target?: string; rel?: string };
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        className={classes}
        {...anchorRest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      className={classes}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
});

Button.displayName = "Button";

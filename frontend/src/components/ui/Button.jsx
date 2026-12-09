
function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  disabled = false,
  onClick,
  block = false,
}) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

  const variants = {
    primary:
      "bg-brand text-white hover:bg-brand-light focus-visible:outline-brand",

    secondary:
      "border border-brand bg-white text-brand hover:bg-ivory focus-visible:outline-brand",

    accent:
      "bg-accent text-white hover:bg-accent-hover focus-visible:outline-accent",

    ghost:
      "text-brand hover:bg-ivory focus-visible:outline-brand",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-3.5 text-base",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${block ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;

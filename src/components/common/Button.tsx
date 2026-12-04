import React from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: string;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-spook-orange hover:bg-spook-orangeLight text-white border border-spook-orange hover:shadow-glow-orange',
  secondary:
    'bg-haunt-card hover:bg-haunt-cardHover text-ghost-white border border-haunt-border hover:border-haunt-borderLight',
  danger:
    'bg-red-900 hover:bg-red-800 text-blood border border-blood hover:shadow-glow-red',
  ghost:
    'bg-transparent hover:bg-haunt-cardHover text-ghost-muted hover:text-ghost-white border border-transparent',
  outline:
    'bg-transparent hover:bg-haunt-card text-ghost-white border border-haunt-borderLight hover:border-spook-orange',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium rounded-lg
        transition-all duration-200 cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-spook-orange focus:ring-offset-2 focus:ring-offset-haunt-bg
        ${VARIANT_CLASSES[variant]}
        ${SIZE_CLASSES[size]}
        ${className}
      `}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon ? (
        <span>{icon}</span>
      ) : null}
      {children}
    </button>
  );
};

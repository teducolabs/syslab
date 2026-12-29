import React, { useEffect, useRef } from 'react';

/** Rounded white floating frame used for all panels on the canvas */
export const FloatingPanel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div className={`bg-surface/95 backdrop-blur border border-border rounded-2xl shadow-float ${className}`} {...props} />
);

export const Divider: React.FC = () => <div className="w-px self-stretch bg-border mx-0.5" />;

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  label: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ active, label, className = '', children, ...props }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    className={`relative h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors disabled:opacity-40 ${
      active ? 'bg-gray-100 text-ink' : 'text-muted hover:text-ink hover:bg-gray-100'
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);

export const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="px-1.5 py-0.5 rounded border border-border bg-gray-50 text-[10px] font-mono text-muted">{children}</kbd>
);

/** Popover anchored below/above a button; closes on outside click or Esc */
export const Popover: React.FC<{
  onClose: () => void;
  placement?: 'down' | 'up';
  align?: 'left' | 'right';
  className?: string;
  children: React.ReactNode;
}> = ({ onClose, placement = 'down', align = 'right', className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const timer = setTimeout(() => document.addEventListener('mousedown', onPointer));
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      className={`absolute z-50 ${placement === 'down' ? 'top-full mt-2' : 'bottom-full mb-2'} ${
        align === 'right' ? 'right-0' : 'left-0'
      } bg-surface border border-border rounded-xl shadow-float p-3 ${className}`}
    >
      {children}
    </div>
  );
};

export const SectionTitle: React.FC<{ children: React.ReactNode; right?: React.ReactNode }> = ({ children, right }) => (
  <div className="flex items-center justify-between mb-2">
    <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted">{children}</h4>
    {right}
  </div>
);

import React, { useEffect, useRef } from 'react';
import type { KindRole } from '../../catalog';
import { getKind, type ComponentKindId } from '../../catalog';
import { getIcon } from '../../catalog/iconRegistry';
import { BrandGlyph, getBrandIcon } from '../../catalog/brandIcons';
import { getCloudIcon } from '../../catalog/cloudIcons';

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

/** Icon tile color by kind role (load source, router, compute, data, messaging, external) */
const ROLE_TILE: Record<KindRole, string> = {
  source: 'bg-violet-50 text-violet-600 border-violet-100',
  router: 'bg-amber-50 text-amber-600 border-amber-100',
  compute: 'bg-sky-50 text-sky-600 border-sky-100',
  data: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  messaging: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100',
  external: 'bg-slate-100 text-slate-600 border-slate-200',
};

const ROLE_HANDLE: Record<KindRole, string> = {
  source: '#8b5cf6',
  router: '#f59e0b',
  compute: '#0ea5e9',
  data: '#10b981',
  messaging: '#d946ef',
  external: '#64748b',
};

export function roleOf(kind: ComponentKindId): KindRole {
  return getKind(kind).role;
}

export function handleColor(kind: ComponentKindId): string {
  return ROLE_HANDLE[roleOf(kind)];
}

/** Tile border by kind role, used with brand logos (white tile so the brand color reads) */
const ROLE_BRAND_TILE: Record<KindRole, string> = {
  source: 'bg-white text-violet-600 border-violet-200',
  router: 'bg-white text-amber-600 border-amber-200',
  compute: 'bg-white text-sky-600 border-sky-200',
  data: 'bg-white text-emerald-600 border-emerald-200',
  messaging: 'bg-white text-fuchsia-600 border-fuchsia-200',
  external: 'bg-white text-slate-600 border-slate-300',
};

/** Icon tile of a node: the official AWS/Azure icon, else the product's brand logo, else the generic icon of its kind */
export const KindIcon: React.FC<{ kind: ComponentKindId; icon?: string; componentId?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  kind,
  icon,
  componentId,
  size = 'md',
}) => {
  const box = size === 'xl' ? 'w-12 h-12 rounded-xl' : size === 'lg' ? 'w-10 h-10 rounded-xl' : size === 'md' ? 'w-8 h-8 rounded-lg' : 'w-7 h-7 rounded-lg';
  const cloud = getCloudIcon(componentId);
  if (cloud) {
    // Official AWS/Azure icon: shown whole and unaltered, it fills the tile
    return <img src={cloud} alt="" draggable={false} className={`${box} shrink-0 object-contain`} />;
  }
  const brand = getBrandIcon(componentId);
  const Icon = getIcon(icon ?? getKind(kind).icon);
  const glyph = size === 'xl' ? 'w-6 h-6' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  const tile = brand ? ROLE_BRAND_TILE[roleOf(kind)] : ROLE_TILE[roleOf(kind)];
  return (
    <div className={`${box} border flex items-center justify-center shrink-0 ${tile}`}>
      {brand ? <BrandGlyph icon={brand} className={glyph} /> : <Icon className={glyph} />}
    </div>
  );
};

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

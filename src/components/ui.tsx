import type { ComponentChildren, JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import { X } from 'lucide-preact';
import type { Categorie } from '../metier/types';
import { CATEGORIES } from '../lib/categories';

export function Logo({ light = false, size = 28 }: { light?: boolean; size?: number }) {
  return (
    <div class="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M4 23V6l8 10" stroke="#2F5BFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M12 16l8-10v17" stroke="#7FA0FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span class={`text-xl font-bold ${light ? 'text-white' : 'text-ink'}`}>Memoa</span>
    </div>
  );
}

export function Badge({ categorie }: { categorie: Categorie }) {
  const c = CATEGORIES[categorie];
  return <span class={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${c.badge}`}>{c.label}</span>;
}

export function Avatar({ prenom, nom, size = 36 }: { prenom?: string; nom?: string; size?: number }) {
  const initiales = `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase() || 'M';
  return (
    <span
      class="inline-flex shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-white"
      style={{ width: size, height: size }}
    >
      {initiales}
    </span>
  );
}

export function IconTile({ children, class: cls = '' }: { children: ComponentChildren; class?: string }) {
  return <span class={`inline-flex rounded-[10px] bg-primary-soft p-2 text-primary ${cls}`}>{children}</span>;
}

export function StatCard(props: { icon: ComponentChildren; value: string; label: string; detail?: string; detailClass?: string }) {
  return (
    <div class="card flex flex-col gap-2.5 p-5">
      <IconTile class="self-start">{props.icon}</IconTile>
      <div class="text-[28px] leading-tight font-bold">{props.value}</div>
      <div class="text-sm font-medium">{props.label}</div>
      {props.detail && <div class={`text-xs font-medium ${props.detailClass ?? 'text-muted'}`}>{props.detail}</div>}
    </div>
  );
}

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: ComponentChildren }) {
  return (
    <div class="flex flex-wrap items-center gap-3">
      <div class="min-w-0 flex-1">
        <h1 class="text-[28px] leading-tight font-bold">{title}</h1>
        {subtitle && <p class="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange(v: T): void }) {
  return (
    <div class="inline-flex gap-1 rounded-[10px] border border-line bg-surface p-1" role="tablist">
      {items.map((it) => (
        <button
          type="button"
          role="tab"
          aria-selected={it.id === value}
          onClick={() => onChange(it.id)}
          class={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
            it.id === value ? 'bg-primary-soft font-semibold text-primary' : 'font-medium text-muted hover:text-ink'
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function ProgressBar({ value, class: cls = 'bg-primary' }: { value: number; class?: string }) {
  return (
    <div class="h-2 w-full overflow-hidden rounded-full bg-bg">
      <div class={`h-full rounded-full ${cls}`} style={{ width: `${Math.max(2, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ComponentChildren }) {
  return (
    <label class="block">
      <span class="field-label">
        {label}
        {hint && <span class="ml-1.5 text-xs font-normal text-muted">· {hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange(v: boolean): void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      class={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-line'}`}
    >
      <span class={`absolute top-0.5 size-[18px] rounded-full bg-white shadow transition-all ${checked ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

export function Modal({ title, subtitle, onClose, children, width = 'max-w-2xl' }: {
  title: string;
  subtitle?: string;
  onClose(): void;
  children: ComponentChildren;
  width?: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-nav/50 p-4 sm:p-8" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        class={`card w-full ${width} p-6 shadow-2xl sm:p-7`}
        onClick={(e: JSX.TargetedMouseEvent<HTMLDivElement>) => e.stopPropagation()}
      >
        <div class="mb-5 flex items-start gap-3">
          <div class="flex-1">
            <h2 class="text-[22px] font-bold">{title}</h2>
            {subtitle && <p class="mt-1 text-[13px] text-muted">{subtitle}</p>}
          </div>
          <button type="button" class="rounded-lg p-1 text-muted hover:bg-bg" onClick={onClose} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon, title, text, children }: { icon: ComponentChildren; title: string; text: string; children?: ComponentChildren }) {
  return (
    <div class="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <IconTile>{icon}</IconTile>
      <div class="font-semibold">{title}</div>
      <p class="max-w-sm text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}

export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return <p class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{message}</p>;
}

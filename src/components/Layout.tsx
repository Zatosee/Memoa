import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { Bell, BookOpen, CalendarDays, FileText, Folder, LayoutDashboard, Menu, Plus, Search, Settings, X } from 'lucide-preact';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import { formatShort, startOfWeek, today } from '../metier/dates';
import { Avatar, Logo } from './ui';
import { ActivityModal } from './ActivityModal';
import { ProjectModal } from './ProjectModal';

const NAV = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/journal', label: 'Journal de bord', icon: BookOpen },
  { href: '/calendrier', label: 'Calendrier', icon: CalendarDays },
  { href: '/projets', label: 'Projets', icon: Folder },
  { href: '/syntheses', label: 'Synthèses', icon: FileText },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { path } = useLocation();
  const { profil, openProjet } = useStore();
  return (
    <aside class="flex h-full w-[260px] shrink-0 flex-col gap-1 bg-nav px-4 pt-7 pb-5">
      <div class="px-3 pb-7">
        <Logo light />
      </div>
      <div class="px-3 pb-2.5 text-[11px] font-semibold tracking-wide text-nav-text">MENU DE NAVIGATION</div>
      <nav class="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <a
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              class={`flex items-center gap-3.5 rounded-[10px] px-3.5 py-3 text-[15px] transition-colors ${
                active ? 'bg-primary font-semibold text-white' : 'font-medium text-nav-text hover:bg-nav-hover hover:text-white'
              }`}
            >
              <Icon size={20} />
              {label}
            </a>
          );
        })}
      </nav>
      <div class="flex-1" />
      {api.mode === 'demo' && (
        <p class="mx-1 mb-3 rounded-lg bg-white/5 px-3 py-2 text-[11px] leading-snug text-nav-text">
          Mode démo : les données restent dans ce navigateur.
        </p>
      )}
      <button type="button" class="btn-primary mb-3 w-full" onClick={() => { openProjet(); onNavigate?.(); }}>
        <Plus size={18} /> Nouveau projet
      </button>
      <div class="flex items-center gap-2.5 rounded-[10px] bg-nav-hover p-3">
        <Avatar prenom={profil?.prenom} nom={profil?.nom} />
        <div class="min-w-0 flex-1">
          <div class="truncate text-[15px] font-semibold text-white">
            {profil ? `${profil.prenom} ${profil.nom}` : '…'}
          </div>
          <div class="text-[13px] text-nav-text capitalize">{profil?.statut ?? ''}</div>
        </div>
        <a
          href="/parametres"
          onClick={onNavigate}
          aria-label="Paramètres"
          class={`rounded-lg p-2 transition-colors ${path.startsWith('/parametres') ? 'bg-primary text-white' : 'bg-white/10 text-nav-text hover:text-white'}`}
        >
          <Settings size={18} />
        </a>
      </div>
    </aside>
  );
}

function Header({ onMenu }: { onMenu(): void }) {
  const { route } = useLocation();
  const { profil } = useStore();
  const [q, setQ] = useState('');
  const lundi = startOfWeek(today());
  return (
    <header class="flex h-[72px] shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-8">
      <button type="button" class="rounded-lg p-2 lg:hidden" onClick={onMenu} aria-label="Ouvrir le menu">
        <Menu size={22} />
      </button>
      <form
        class="flex h-10 w-full max-w-[420px] items-center gap-2 rounded-lg bg-bg px-3"
        onSubmit={(e) => {
          e.preventDefault();
          route(`/journal?q=${encodeURIComponent(q)}`);
        }}
      >
        <Search size={18} class="text-muted" />
        <input
          value={q}
          onInput={(e) => setQ(e.currentTarget.value)}
          class="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          placeholder="Rechercher une activité, un projet, un outil…"
          aria-label="Rechercher"
        />
      </form>
      <div class="flex-1" />
      <div class="hidden items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium md:flex">
        <CalendarDays size={18} class="text-muted" /> Semaine du {formatShort(lundi)}
      </div>
      <button type="button" class="rounded-lg border border-line p-2" aria-label="Notifications">
        <Bell size={20} />
      </button>
      <a href="/parametres" aria-label="Mon profil">
        <Avatar prenom={profil?.prenom} nom={profil?.nom} />
      </a>
    </header>
  );
}

export function AppLayout({ children }: { children: ComponentChildren }) {
  const [drawer, setDrawer] = useState(false);
  const { activiteEditor, projetEditor } = useStore();
  return (
    <div class="flex h-full">
      <div class="hidden lg:block">
        <Sidebar />
      </div>
      {drawer && (
        <div class="fixed inset-0 z-40 flex lg:hidden">
          <Sidebar onNavigate={() => setDrawer(false)} />
          <button type="button" class="flex-1 bg-nav/50" onClick={() => setDrawer(false)} aria-label="Fermer le menu">
            <X class="m-4 text-white" />
          </button>
        </div>
      )}
      <div class="flex min-w-0 flex-1 flex-col">
        <Header onMenu={() => setDrawer(true)} />
        <main class="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div class="mx-auto flex max-w-[1200px] flex-col gap-6">{children}</div>
        </main>
      </div>
      {activiteEditor.open && <ActivityModal />}
      {projetEditor.open && <ProjectModal />}
    </div>
  );
}

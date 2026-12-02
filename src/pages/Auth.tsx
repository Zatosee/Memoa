import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { BookOpen, Check, CircleCheck, Eye, EyeOff, Lock, Mail, Share2, Sparkles, Award, Plus, User } from 'lucide-preact';
import { api } from '../lib/api';
import { useStore } from '../lib/store';
import type { Statut } from '../lib/types';
import { ErrorText, Logo } from '../components/ui';

function AuthLayout({ children }: { children: ComponentChildren }) {
  return (
    <div class="flex min-h-full">
      <aside class="relative hidden w-[44%] max-w-[640px] flex-col overflow-hidden bg-gradient-to-br from-nav via-[#14307A] to-primary p-14 text-white lg:flex">
        <div class="pointer-events-none absolute -top-32 -right-16 size-80 rounded-full border border-white/15" />
        <div class="pointer-events-none absolute -bottom-24 -left-36 size-72 rounded-full border border-white/10" />
        <Logo light size={32} />
        <div class="flex flex-1 flex-col justify-center">
          <h1 class="max-w-[500px] text-[44px] leading-[1.15] font-bold">
            Un journal de bord pour valoriser ton <span class="text-[#8FB0FF]">parcours.</span>
          </h1>
          <p class="mt-4 max-w-[460px] text-base leading-relaxed text-nav-text">
            Renseigne tes missions au quotidien, Memoa rédige tes synthèses pour ton tuteur et ton école.
          </p>
          <ul class="mt-8 flex flex-col gap-3.5 text-[15px] font-medium">
            {[
              [BookOpen, 'Saisis une activité en moins d’une minute'],
              [Sparkles, 'Synthèses générées automatiquement'],
              [Share2, 'Partage en un clic avec ton tuteur'],
              [Award, 'Suivi de ton parcours pour le rapport de fin d’année'],
            ].map(([Icon, text]) => {
              const I = Icon as typeof BookOpen;
              return (
                <li class="flex items-center gap-3" key={text as string}>
                  <span class="rounded-lg bg-white/10 p-1.5"><I size={18} /></span>
                  {text as string}
                </li>
              );
            })}
          </ul>
        </div>
        <p class="text-xs text-nav-text">© {new Date().getFullYear()} Memoa · Projet de développement logiciel</p>
      </aside>
      <main class="flex flex-1 items-center justify-center bg-surface px-6 py-12">
        <div class="w-full max-w-[520px]">
          <div class="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </main>
    </div>
  );
}

function BigField({ label, icon, children }: { label: string; icon: ComponentChildren; children: ComponentChildren }) {
  return (
    <label class="block">
      <span class="mb-2 block text-[15px] font-semibold">{label}</span>
      <span class="flex h-[52px] items-center gap-2.5 rounded-[10px] border border-line bg-bg px-4 text-muted focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        {icon}
        {children}
      </span>
    </label>
  );
}

const inputCls = 'h-full w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted';

function Separator() {
  return (
    <div class="flex items-center gap-3.5 text-[15px] text-muted">
      <span class="h-px flex-1 bg-line" /> ou <span class="h-px flex-1 bg-line" />
    </div>
  );
}

function PasswordInput({ value, onInput, placeholder, autocomplete }: { value: string; onInput(v: string): void; placeholder: string; autocomplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <input
        type={show ? 'text' : 'password'}
        class={inputCls}
        value={value}
        onInput={(e) => onInput(e.currentTarget.value)}
        placeholder={placeholder}
        autoComplete={autocomplete}
        required
      />
      <button type="button" class="text-muted hover:text-ink" onClick={() => setShow(!show)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: Event) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.signIn(email, password, remember);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <form class="flex flex-col gap-[22px]" onSubmit={submit}>
        <div class="pb-2">
          <h2 class="text-[44px] leading-tight font-bold">Bon retour !</h2>
          <p class="mt-2.5 text-[17px] leading-relaxed text-muted">Connecte-toi à ton compte Memoa pour retrouver tes activités.</p>
        </div>
        <BigField label="Adresse e-mail" icon={<Mail size={20} />}>
          <input type="email" class={inputCls} value={email} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="nom@email.fr" autoComplete="email" required />
        </BigField>
        <BigField label="Mot de passe" icon={<Lock size={20} />}>
          <PasswordInput value={password} onInput={setPassword} placeholder="Mot de passe" autocomplete="current-password" />
        </BigField>
        <div class="flex items-center gap-2.5 text-[15px]">
          <input id="remember" type="checkbox" class="size-[18px] accent-primary" checked={remember} onChange={(e) => setRemember(e.currentTarget.checked)} />
          <label for="remember" class="flex-1">Se souvenir de moi</label>
          <button
            type="button"
            class="font-semibold text-primary hover:underline"
            onClick={() => {
              setError(null);
              if (!email) return setError('Indique ton e-mail pour recevoir le lien de réinitialisation.');
              api.resetPassword(email).then(() => setInfo('Un e-mail de réinitialisation t’a été envoyé.')).catch((e: Error) => setError(e.message));
            }}
          >
            Mot de passe oublié ?
          </button>
        </div>
        <ErrorText message={error} />
        {info && <p class="rounded-lg bg-sup-soft px-3 py-2 text-sm text-sup">{info}</p>}
        <button type="submit" class="btn-primary h-[52px] w-full text-base" disabled={busy}>Se connecter</button>
        {api.startDemo && (
          <>
            <Separator />
            <button type="button" class="btn-ghost h-[52px] w-full text-base" onClick={() => api.startDemo!()}>
              <Sparkles size={18} /> Essayer avec des données de démo
            </button>
          </>
        )}
        <p class="text-center text-[15px] text-muted">
          Pas encore de compte ? <a href="/inscription" class="font-semibold text-primary hover:underline">S’inscrire</a>
        </p>
      </form>
    </AuthLayout>
  );
}

const motDePasseValide = (p: string) => p.length >= 8 && /\d/.test(p);

/**
 * Réinitialisation du mot de passe. On y arrive par le lien reçu par e-mail
 * (« Mot de passe oublié ? »), qui ouvre une session temporaire, ou depuis les
 * paramètres pour changer son mot de passe.
 */
export function ResetPasswordPage() {
  const { session } = useStore();
  const { route } = useLocation();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: Event) {
    e.preventDefault();
    setError(null);
    if (!motDePasseValide(password)) return setError('Le mot de passe doit faire 8 caractères minimum, dont 1 chiffre.');
    if (password !== confirm) return setError('Les deux mots de passe ne sont pas identiques.');
    setBusy(true);
    try {
      await api.updatePassword(password);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthLayout>
        <div class="flex flex-col gap-[22px]">
          <span class="flex size-14 items-center justify-center rounded-full bg-sup-soft text-sup"><CircleCheck size={28} /></span>
          <div>
            <h2 class="text-[44px] leading-tight font-bold">Mot de passe modifié</h2>
            <p class="mt-2.5 text-[17px] leading-relaxed text-muted">Ton nouveau mot de passe est enregistré. Utilise-le à ta prochaine connexion.</p>
          </div>
          <button type="button" class="btn-primary h-[52px] w-full text-base" onClick={() => route('/', true)}>Accéder à mon journal</button>
        </div>
      </AuthLayout>
    );
  }

  // Sans session : le lien a déjà servi, a expiré, ou la page a été ouverte directement.
  if (!session) {
    return (
      <AuthLayout>
        <div class="flex flex-col gap-[22px]">
          <div>
            <h2 class="text-[44px] leading-tight font-bold">Lien expiré</h2>
            <p class="mt-2.5 text-[17px] leading-relaxed text-muted">
              Ce lien de réinitialisation n’est plus valable. Retourne à la connexion, indique ton e-mail puis clique sur « Mot de passe oublié ? » pour en recevoir un nouveau.
            </p>
          </div>
          <a href="/connexion" class="btn-primary h-[52px] w-full text-base">Retour à la connexion</a>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <form class="flex flex-col gap-[22px]" onSubmit={submit}>
        <div class="pb-2">
          <h2 class="text-[44px] leading-tight font-bold">Nouveau mot de passe</h2>
          <p class="mt-2.5 text-[17px] leading-relaxed text-muted">Choisis un nouveau mot de passe pour le compte {session.email}.</p>
        </div>
        <div>
          <BigField label="Nouveau mot de passe" icon={<Lock size={20} />}>
            <PasswordInput value={password} onInput={setPassword} placeholder="8 caractères minimum" autocomplete="new-password" />
          </BigField>
          <p class="mt-2 text-[13px] text-muted">8 caractères minimum, dont 1 chiffre</p>
        </div>
        <BigField label="Confirmer le mot de passe" icon={<Lock size={20} />}>
          <PasswordInput value={confirm} onInput={setConfirm} placeholder="Retape le mot de passe" autocomplete="new-password" />
        </BigField>
        <ErrorText message={error} />
        <button type="submit" class="btn-primary h-[52px] w-full text-base" disabled={busy}>Enregistrer le mot de passe</button>
        <p class="text-center text-[15px] text-muted">
          <a href="/" class="font-semibold text-primary hover:underline">Annuler</a>
        </p>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const [statut, setStatut] = useState<Statut>('alternant');
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cgu, setCgu] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: Event) {
    e.preventDefault();
    setError(null);
    if (!motDePasseValide(password)) return setError('Le mot de passe doit faire 8 caractères minimum, dont 1 chiffre.');
    if (!cgu) return setError('Accepte les conditions d’utilisation pour créer ton compte.');
    setBusy(true);
    try {
      await api.signUp({ email, password, prenom, nom, statut });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <form class="flex flex-col gap-[18px]" onSubmit={submit}>
        <div class="pb-2">
          <h2 class="text-[44px] leading-tight font-bold">Créer un compte</h2>
          <p class="mt-2.5 text-[17px] text-muted">Commence ton journal de bord en moins d’une minute.</p>
        </div>
        <div>
          <span class="mb-2 block text-[15px] font-semibold">Je suis</span>
          <div class="flex gap-2">
            {(['alternant', 'stagiaire'] as Statut[]).map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setStatut(s)}
                aria-pressed={statut === s}
                class={`chip px-4 py-2 text-[15px] capitalize ${statut === s ? 'border-primary bg-primary-soft text-primary' : 'border-line hover:bg-bg'}`}
              >
                {statut === s ? <Check size={16} /> : <Plus size={16} />} {s}
              </button>
            ))}
          </div>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <BigField label="Prénom" icon={<User size={20} />}>
            <input class={inputCls} value={prenom} onInput={(e) => setPrenom(e.currentTarget.value)} placeholder="Prénom" autoComplete="given-name" required />
          </BigField>
          <BigField label="Nom" icon={<User size={20} />}>
            <input class={inputCls} value={nom} onInput={(e) => setNom(e.currentTarget.value)} placeholder="Nom" autoComplete="family-name" required />
          </BigField>
        </div>
        <BigField label="Adresse e-mail" icon={<Mail size={20} />}>
          <input type="email" class={inputCls} value={email} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="nom@email.fr" autoComplete="email" required />
        </BigField>
        <div>
          <BigField label="Mot de passe" icon={<Lock size={20} />}>
            <PasswordInput value={password} onInput={setPassword} placeholder="8 caractères minimum" autocomplete="new-password" />
          </BigField>
          <p class="mt-2 text-[13px] text-muted">8 caractères minimum, dont 1 chiffre</p>
        </div>
        <label class="flex items-center gap-2.5 text-[15px]">
          <input type="checkbox" class="size-[18px] accent-primary" checked={cgu} onChange={(e) => setCgu(e.currentTarget.checked)} />
          <span>
            J’accepte les <span class="font-semibold text-primary">conditions d’utilisation</span>
          </span>
        </label>
        <ErrorText message={error} />
        <button type="submit" class="btn-primary h-[52px] w-full text-base" disabled={busy}>Créer mon compte</button>
        <p class="text-center text-[15px] text-muted">
          Déjà un compte ? <a href="/connexion" class="font-semibold text-primary hover:underline">Se connecter</a>
        </p>
      </form>
    </AuthLayout>
  );
}

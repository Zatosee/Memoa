import { LocationProvider, Route, Router, useLocation } from 'preact-iso';
import { useEffect } from 'preact/hooks';
import { StoreProvider, useStore } from './lib/store';
import { AppLayout } from './components/Layout';
import { LoginPage, RegisterPage, ResetPasswordPage } from './pages/Auth';
import { DashboardPage } from './pages/Dashboard';
import { JournalPage } from './pages/Journal';
import { CalendarPage } from './pages/Calendar';
import { ProjectsPage } from './pages/Projects';
import { SynthesesPage } from './pages/Syntheses';
import { SettingsPage } from './pages/Settings';
import { SharedPage } from './pages/Shared';

const PUBLIC = ['/connexion', '/inscription'];

function Redirect({ to }: { to: string }) {
  const { route } = useLocation();
  useEffect(() => route(to, true), [to]);
  return null;
}

function Routes() {
  const { session, ready } = useStore();
  const { path } = useLocation();

  // Lien de partage : accessible sans compte
  if (path.startsWith('/partage/')) {
    return (
      <Router>{[<Route path="/partage/:jeton" component={SharedPage} />]}</Router>
    );
  }

  if (!ready) return <div class="flex h-full items-center justify-center text-muted">Chargement…</div>;

  // Réinitialisation du mot de passe : le lien reçu par e-mail ouvre une session,
  // mais la page doit aussi s'afficher si ce lien a expiré (sans session).
  if (path === '/reinitialisation') {
    return (
      <Router>{[<Route path="/reinitialisation" component={ResetPasswordPage} />]}</Router>
    );
  }

  if (!session) {
    if (!PUBLIC.includes(path)) return <Redirect to="/connexion" />;
    return (
      <Router>
        <Route path="/connexion" component={LoginPage} />
        <Route path="/inscription" component={RegisterPage} />
      </Router>
    );
  }

  if (PUBLIC.includes(path)) return <Redirect to="/" />;

  return (
    <AppLayout>
      <Router>
        <Route path="/" component={DashboardPage} />
        <Route path="/journal" component={JournalPage} />
        <Route path="/calendrier" component={CalendarPage} />
        <Route path="/projets" component={ProjectsPage} />
        <Route path="/syntheses" component={SynthesesPage} />
        <Route path="/parametres" component={SettingsPage} />
        <Route default component={() => <Redirect to="/" />} />
      </Router>
    </AppLayout>
  );
}

export function App() {
  return (
    <LocationProvider>
      <StoreProvider>
        <Routes />
      </StoreProvider>
    </LocationProvider>
  );
}

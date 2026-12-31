import React, { useState, useEffect } from 'react';
import { Button, Icon } from 'stylesheet/react';
import type { IconName } from 'stylesheet/react';
import { Dashboard } from './pages/Dashboard.js';
import { Briefs } from './pages/Briefs.js';
import { BriefDetail } from './pages/BriefDetail.js';
import { Connectors } from './pages/Connectors.js';
import { ConnectorDetail } from './pages/ConnectorDetail.js';
import { Memory } from './pages/Memory.js';
import { Config } from './pages/Config.js';
import { Logs } from './pages/Logs.js';
import { Usage } from './pages/Usage.js';
import { Setup } from './pages/Setup.js';

type Page =
  | { name: 'dashboard' }
  | { name: 'briefs' }
  | { name: 'brief'; date: string }
  | { name: 'connectors' }
  | { name: 'connector-detail'; connector: string }
  | { name: 'memory' }
  | { name: 'config' }
  | { name: 'logs' }
  | { name: 'usage' };

const navItems: { page: Page; label: string; icon: IconName }[] = [
  { page: { name: 'dashboard' }, label: 'Dashboard', icon: 'home' },
  { page: { name: 'briefs' }, label: 'Briefs', icon: 'check' },
  { page: { name: 'connectors' }, label: 'Connectors', icon: 'link' },
  { page: { name: 'memory' }, label: 'Memory', icon: 'star' },
  { page: { name: 'config' }, label: 'Config', icon: 'gear' },
  { page: { name: 'usage' }, label: 'Usage', icon: 'trend' },
  { page: { name: 'logs' }, label: 'Logs', icon: 'activity' },
];

export function App() {
  const [page, setPage] = useState<Page>({ name: 'dashboard' });
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/setup/status')
      .then((r) => r.json())
      .then((data: { config_exists: boolean }) => {
        setNeedsSetup(!data.config_exists);
      })
      .catch(() => setNeedsSetup(false));
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (p: Page) => {
    setPage(p);
    setMenuOpen(false);
  };

  // Loading state
  if (needsSetup === null) {
    return (
      <div className="ss-empty">
        <p>Loading...</p>
      </div>
    );
  }

  // Setup wizard
  if (needsSetup) {
    return <Setup onComplete={() => setNeedsSetup(false)} />;
  }

  return (
    <div className="ss-shell">
      <div className="ss-shell-in">
        <aside className="ss-side" data-open={menuOpen ? '' : undefined}>
          <div className="ss-side-top">
            <div className="ss-brand cs-brand">
              Callsheet
              <small className="ss-small ss-muted">Daily Brief Dashboard</small>
            </div>
            <Button
              className="ss-menu-btn"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              Menu
            </Button>
          </div>
          <nav className="ss-nav" aria-label="Main">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={`#${item.page.name}`}
                aria-current={page.name === item.page.name ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.page);
                }}
              >
                <Icon name={item.icon} />
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
        <main className="ss-main">{renderPage(page, navigate)}</main>
      </div>
    </div>
  );
}

function renderPage(page: Page, navigate: (p: Page) => void) {
  switch (page.name) {
    case 'dashboard':
      return <Dashboard onNavigate={navigate} />;
    case 'briefs':
      return <Briefs onNavigate={navigate} />;
    case 'brief':
      return <BriefDetail date={page.date} onBack={() => navigate({ name: 'briefs' })} />;
    case 'connectors':
      return <Connectors onNavigate={navigate} />;
    case 'connector-detail':
      return (
        <ConnectorDetail
          connector={page.connector}
          onBack={() => navigate({ name: 'connectors' })}
        />
      );
    case 'memory':
      return <Memory />;
    case 'config':
      return <Config />;
    case 'usage':
      return <Usage />;
    case 'logs':
      return <Logs />;
  }
}

import React, { useState, useEffect } from 'react';
import { NavBar } from 'stylesheet/react';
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

const navItems: { page: Page; label: string }[] = [
  { page: { name: 'dashboard' }, label: 'Dashboard' },
  { page: { name: 'briefs' }, label: 'Briefs' },
  { page: { name: 'connectors' }, label: 'Connectors' },
  { page: { name: 'memory' }, label: 'Memory' },
  { page: { name: 'config' }, label: 'Config' },
  { page: { name: 'usage' }, label: 'Usage' },
  { page: { name: 'logs' }, label: 'Logs' },
];

export function App() {
  const [page, setPage] = useState<Page>(
    () =>
      navItems.find((i) => `#${i.page.name}` === window.location.hash)?.page ?? {
        name: 'dashboard',
      },
  );
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/setup/status')
      .then((r) => r.json())
      .then((data: { config_exists: boolean }) => {
        setNeedsSetup(!data.config_exists);
      })
      .catch(() => setNeedsSetup(false));
  }, []);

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
    <div className="ss-page">
      <NavBar
        name="Callsheet"
        home="/"
        nav={navItems.map((item) => ({
          label: item.label,
          href: `#${item.page.name}`,
          current: page.name === item.page.name,
        }))}
        onSelect={(link) => {
          const item = navItems.find((i) => i.label === link.label);
          setPage(item ? item.page : { name: 'dashboard' });
        }}
      >
        <span className="ss-small ss-muted cs-tagline">Daily Brief Dashboard</span>
      </NavBar>
      <main>{renderPage(page, setPage)}</main>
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

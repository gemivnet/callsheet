import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button, PageHeader, Panel } from 'stylesheet/react';
import { CheckIcon } from '../components/CheckIcon.js';
import { EnabledTag } from '../components/EnabledTag.js';
import { useFetch } from '../hooks.js';

interface CheckResult {
  icon: string;
  message: string;
  detail: string;
}

interface ConnectorDetailData {
  name: string;
  enabled: boolean;
  has_auth: boolean;
  has_validate: boolean;
  config: Record<string, unknown>;
  checks: CheckResult[];
  accounts: string[] | null;
}

const LABELS: Record<string, string> = {
  weather: 'Weather',
  todoist: 'Todoist',
  google_calendar: 'Google Calendar',
  gmail: 'Gmail',
  aviation_weather: 'Aviation Weather',
  market: 'Market',
  home_assistant: 'Home Assistant',
  actual_budget: 'Actual Budget',
};

interface Props {
  connector: string;
  onBack: () => void;
}

export function ConnectorDetail({ connector, onBack }: Props) {
  const { data, loading, refetch } = useFetch<ConnectorDetailData>(`/api/connectors/${connector}`);
  const [authLoading, setAuthLoading] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollRef = useRef<number | null>(null);

  // Poll for popup close and refetch when it does
  const watchPopup = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = window.setInterval(() => {
      if (popupRef.current?.closed) {
        if (pollRef.current) clearInterval(pollRef.current);
        popupRef.current = null;
        setAuthLoading(null);
        refetch();
      }
    }, 500);
  }, [refetch]);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleAuth = async (accountName?: string) => {
    setAuthLoading(accountName ?? '__default__');
    try {
      const res = await fetch(`/api/connectors/${connector}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: accountName }),
      });
      const result = await res.json();
      if (result.auth_url) {
        popupRef.current = window.open(result.auth_url, '_blank', 'width=500,height=700');
        watchPopup();
      }
    } catch {
      setAuthLoading(null);
    }
  };

  const label = LABELS[connector] ?? connector;
  const authHint = 'This connector uses OAuth. Authorize accounts to grant read access.';

  return (
    <div className="cs-stack">
      <Button variant="ghost" icon="chevL" className="cs-start" onClick={onBack}>
        Back to Connectors
      </Button>

      <PageHeader
        title={label}
        actions={
          data && (
            <>
              <EnabledTag enabled={data.enabled} />
              {data.has_auth && !data.accounts?.length && (
                <Button
                  variant="primary"
                  onClick={() => handleAuth()}
                  disabled={authLoading !== null}
                >
                  {authLoading ? 'Authorizing...' : `Authorize ${label}`}
                </Button>
              )}
            </>
          )
        }
      >
        {data?.has_auth && !data.accounts?.length && authHint}
      </PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {data && (
        <>
          {/* Status Checks */}
          {data.checks.length === 0 ? (
            <div className="ss-row">
              <span className="ss-muted">No validation checks available.</span>
              <Button size="sm" onClick={refetch}>
                Re-check
              </Button>
            </div>
          ) : (
            <Panel title="Status Checks" actions={<Button onClick={refetch}>Re-check</Button>}>
              <ul className="ss-rows">
                {data.checks.map((check, i) => (
                  <li key={i} className="cs-check">
                    <CheckIcon icon={check.icon} />
                    <span className="grow cs-value">
                      {check.message}
                      {check.detail && <span className="ss-muted"> — {check.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {/* Auth section: with no named accounts the button sits in the page header */}
          {data.has_auth && !!data.accounts?.length && (
            <Panel title="Authorization">
              <div className="ss-stack">
                <p className="ss-muted">{authHint}</p>
                <ul className="ss-rows">
                  {data.accounts.map((acct) => (
                    <li key={acct} className="cs-between">
                      <span className="cs-value">{acct}</span>
                      <Button onClick={() => handleAuth(acct)} disabled={authLoading === acct}>
                        {authLoading === acct ? 'Authorizing...' : 'Authorize'}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>
          )}

          {/* Configuration */}
          {Object.keys(data.config).length === 0 ? (
            <p className="ss-muted">Not configured. Add this connector to your config.yaml.</p>
          ) : (
            <Panel title="Configuration">
              <div className="ss-table-wrap">
                <table className="ss-table">
                  <thead>
                    <tr>
                      <th scope="col">Key</th>
                      <th scope="col">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(data.config).map(([key, val]) => (
                      <tr key={key}>
                        <td>
                          <code className="ss-mono cs-key">{key}</code>
                        </td>
                        <td className="cs-value">
                          {typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}

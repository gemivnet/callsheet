import React from 'react';
import { Icon, PageHeader, Panel } from 'stylesheet/react';
import { EnabledTag } from '../components/EnabledTag.js';
import { useFetch } from '../hooks.js';

interface ConnectorInfo {
  name: string;
  enabled: boolean;
  has_auth: boolean;
  has_validate: boolean;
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
  onNavigate: (page: { name: 'connector-detail'; connector: string }) => void;
}

export function Connectors({ onNavigate }: Props) {
  const { data, loading } = useFetch<{ connectors: ConnectorInfo[] }>('/api/connectors');

  return (
    <div>
      <PageHeader title="Connectors">Data sources that feed into your daily brief.</PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {data && (
        <Panel>
          <ul className="ss-rows">
            {data.connectors.map((conn) => (
              <li key={conn.name}>
                <button
                  type="button"
                  className="cs-open"
                  onClick={() => onNavigate({ name: 'connector-detail', connector: conn.name })}
                >
                  <span className="grow">
                    {LABELS[conn.name] ?? conn.name}
                    <span className="sub">
                      {conn.has_auth && 'OAuth'}
                      {conn.has_auth && conn.has_validate && ' · '}
                      {conn.has_validate && 'Validatable'}
                    </span>
                  </span>
                  <EnabledTag enabled={conn.enabled} />
                  <Icon name="chevR" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

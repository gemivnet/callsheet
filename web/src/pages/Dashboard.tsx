import React, { useState } from 'react';
import { Button, KeyValue, PageHeader, Panel, Tag } from 'stylesheet/react';
import { BriefRows } from '../components/BriefRows.js';
import type { BriefSummary } from '../components/BriefRows.js';
import { useFetch } from '../hooks.js';

interface HealthData {
  status: string;
  mode: string;
  today: string;
  uptime_seconds: number;
  generating: boolean;
}

interface Props {
  onNavigate: (page: { name: 'brief'; date: string }) => void;
}

export function Dashboard({ onNavigate }: Props) {
  const { data: health } = useFetch<HealthData>('/api/health');
  const { data: briefsData, refetch } = useFetch<{ briefs: BriefSummary[] }>('/api/briefs');
  const [generating, setGenerating] = useState(false);

  const today = health?.today;
  const todayBrief = briefsData?.briefs?.find((b) => b.date === today);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/briefs/generate', { method: 'POST' });
      if (res.ok) refetch();
    } finally {
      setGenerating(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div>
      <PageHeader
        title="Dashboard"
        actions={
          <Button variant="primary" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating...' : 'Generate Brief Now'}
          </Button>
        }
      />

      <div className="cs-stack">
        <Panel>
          <KeyValue
            rows={[
              [
                'Status',
                health ? (
                  <>
                    <Tag tone="good">Online</Tag>{' '}
                    <span className="ss-muted">Uptime: {formatUptime(health.uptime_seconds)}</span>
                  </>
                ) : (
                  'Loading...'
                ),
              ],
              [
                "Today's Brief",
                todayBrief ? (
                  <button
                    type="button"
                    className="cs-link ss-link"
                    onClick={() => onNavigate({ name: 'brief', date: todayBrief.date })}
                  >
                    {todayBrief.title}
                  </button>
                ) : (
                  <span className="ss-muted">{health ? 'Not generated' : 'Loading...'}</span>
                ),
              ],
              ['Total Briefs', briefsData?.briefs?.length ?? 0],
            ]}
          />
        </Panel>

        {briefsData && briefsData.briefs.length > 0 && (
          <Panel title="Recent Briefs">
            <BriefRows
              briefs={briefsData.briefs.slice(0, 7)}
              onOpen={(date) => onNavigate({ name: 'brief', date })}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Button, PageHeader, Panel, Stat, Tag } from 'stylesheet/react';
import { BriefRows } from '../components/BriefRows.js';
import type { BriefSummary } from '../components/BriefRows.js';
import { useFetch } from '../hooks.js';

interface HealthData {
  status: string;
  mode: string;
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

  const today = new Date().toISOString().slice(0, 10);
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
      <PageHeader title="Dashboard" />

      <div className="cs-stack">
        <div className="ss-grid">
          <Panel>
            <Stat label="Status" value={health ? <Tag tone="good">Online</Tag> : 'Loading...'}>
              {health && `Uptime: ${formatUptime(health.uptime_seconds)}`}
            </Stat>
          </Panel>

          <Panel>
            <Stat
              label="Today's Brief"
              value={
                todayBrief ? (
                  <button
                    type="button"
                    className="cs-link ss-link"
                    onClick={() => onNavigate({ name: 'brief', date: today })}
                  >
                    {todayBrief.title}
                  </button>
                ) : (
                  <span className="ss-muted">Not generated</span>
                )
              }
            />
          </Panel>

          <Panel>
            <Stat label="Total Briefs" value={briefsData?.briefs?.length ?? 0} />
          </Panel>
        </div>

        <Panel title="Quick Actions">
          <Button variant="primary" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating...' : 'Generate Brief Now'}
          </Button>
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

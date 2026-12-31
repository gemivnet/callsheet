import React from 'react';
import { Button, PageHeader, Panel } from 'stylesheet/react';
import { useFetch } from '../hooks.js';

interface LogsData {
  lines: string[];
  total: number;
}

export function Logs() {
  const { data, loading, refetch } = useFetch<LogsData>('/api/logs?lines=200');

  return (
    <div>
      <PageHeader title="Logs" actions={<Button onClick={refetch}>Refresh</Button>}>
        Output from scheduled generation runs.
      </PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {data && data.lines.length === 0 && <p className="ss-muted">No logs yet.</p>}

      {data && data.lines.length > 0 && (
        <Panel>
          <p className="ss-hint">
            Showing last {data.lines.length} of {data.total} lines
          </p>
          <pre className="ss-well cs-log ss-mono">{data.lines.join('\n')}</pre>
        </Panel>
      )}
    </div>
  );
}

import React from 'react';
import { EmptyState, PageHeader, Panel } from 'stylesheet/react';
import { BriefRows } from '../components/BriefRows.js';
import type { BriefSummary } from '../components/BriefRows.js';
import { useFetch } from '../hooks.js';

interface Props {
  onNavigate: (page: { name: 'brief'; date: string }) => void;
}

export function Briefs({ onNavigate }: Props) {
  const { data, loading } = useFetch<{ briefs: BriefSummary[] }>('/api/briefs');

  return (
    <div>
      <PageHeader title="Briefs">History of generated daily briefs.</PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {data && data.briefs.length === 0 && (
        <EmptyState>No briefs generated yet. Go to Dashboard to generate your first brief.</EmptyState>
      )}

      {data && data.briefs.length > 0 && (
        <Panel>
          <BriefRows
            briefs={data.briefs}
            showSections
            onOpen={(date) => onNavigate({ name: 'brief', date })}
          />
        </Panel>
      )}
    </div>
  );
}

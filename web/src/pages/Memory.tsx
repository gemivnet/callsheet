import React from 'react';
import { Button, EmptyState, PageHeader, Panel } from 'stylesheet/react';
import { useFetch } from '../hooks.js';

interface MemoryEntry {
  date: string;
  insights: string[];
}

export function Memory() {
  const { data, loading, refetch } = useFetch<{ memories: MemoryEntry[] }>('/api/memory');

  const handleDelete = async (date: string) => {
    if (!confirm(`Delete memory for ${date}?`)) return;
    await fetch(`/api/memory/${date}`, { method: 'DELETE' });
    refetch();
  };

  return (
    <div>
      <PageHeader title="Memory">Insights extracted from each brief for continuity across days.</PageHeader>

      <div className="cs-stack">
        {loading && <p className="ss-muted">Loading...</p>}

        {data && data.memories.length === 0 && (
          <EmptyState>No memories yet. Generate a brief first.</EmptyState>
        )}

        {data?.memories.map((mem) => (
          <Panel
            key={mem.date}
            title={mem.date}
            actions={
              <Button variant="danger" size="sm" onClick={() => handleDelete(mem.date)}>
                Delete
              </Button>
            }
          >
            <ul className="cs-insights">
              {mem.insights.map((insight, i) => (
                <li key={i}>{insight}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </div>
  );
}

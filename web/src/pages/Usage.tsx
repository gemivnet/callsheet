import React from 'react';
import { PageHeader, Panel, Stat } from 'stylesheet/react';
import { useFetch } from '../hooks.js';

interface UsageSummary {
  month: string;
  total_cost_usd: number;
  total_input_tokens: number;
  total_output_tokens: number;
  brief_count: number;
  total_api_calls: number;
  by_model: Record<string, { calls: number; cost: number }>;
}

export function Usage() {
  const { data, loading } = useFetch<UsageSummary>('/api/usage');

  const stats: [string, string | number][] = data
    ? [
        ['Month', data.month],
        ['Total Cost', `$${data.total_cost_usd.toFixed(4)}`],
        ['Briefs Generated', data.brief_count],
        ['API Calls', data.total_api_calls],
        ['Input Tokens', data.total_input_tokens.toLocaleString()],
        ['Output Tokens', data.total_output_tokens.toLocaleString()],
      ]
    : [];

  return (
    <div>
      <PageHeader title="Usage">API cost tracking for the current month.</PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {data && (
        <div className="cs-stack">
          <div className="ss-grid">
            {stats.map(([label, value]) => (
              <Panel key={label}>
                <Stat label={label} value={value} />
              </Panel>
            ))}
          </div>

          {Object.keys(data.by_model).length > 0 && (
            <Panel title="By Model">
              <div className="ss-table-wrap">
                <table className="ss-table">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col" className="num">
                        Calls
                      </th>
                      <th scope="col" className="num">
                        Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(data.by_model).map(([model, info]) => (
                      <tr key={model}>
                        <td>{model}</td>
                        <td className="num">{info.calls}</td>
                        <td className="num">${info.cost.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

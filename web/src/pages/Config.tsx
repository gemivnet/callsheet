import React, { useState, useEffect } from 'react';
import { Button, Icon, PageHeader, Panel } from 'stylesheet/react';

export function Config() {
  const [config, setConfig] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((data) => {
        setConfig(JSON.stringify(data, null, 2));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const parsed = JSON.parse(config);
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      if (res.ok) {
        setStatus('Saved!');
      } else {
        const err = await res.json();
        setStatus(`Error: ${err.error}`);
      }
    } catch (e) {
      setStatus(`Invalid JSON: ${e}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Config">
        Edit your config.yaml (shown as JSON). Changes are saved back as YAML.
      </PageHeader>

      {loading && <p className="ss-muted">Loading...</p>}

      {!loading && (
        <Panel>
          <div className="ss-stack">
            <textarea
              className="ss-input ss-mono"
              aria-label="config.yaml as JSON"
              value={config}
              onChange={(e) => setConfig(e.target.value)}
              rows={30}
              spellCheck={false}
            />
            <div className="ss-row">
              <Button variant="primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Config'}
              </Button>
              {status === 'Saved!' && (
                <span className="ss-tag ss-good" role="status">
                  <Icon name="check" size={13} />
                  {status}
                </span>
              )}
              {status && status !== 'Saved!' && (
                <p className="ss-error" role="alert">
                  <Icon name="info" size={15} />
                  <span>{status}</span>
                </p>
              )}
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}

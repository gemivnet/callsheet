import React from 'react';
import { Banner, Button, Icon, PageHeader, Panel } from 'stylesheet/react';
import { useFetch } from '../hooks.js';

interface BriefItem {
  label: string;
  time?: string;
  note?: string;
  checkbox?: boolean;
  highlight?: boolean;
  urgent?: boolean;
}

interface BriefSection {
  heading: string;
  items?: BriefItem[];
  body?: string;
}

interface Brief {
  title: string;
  subtitle?: string;
  sections: BriefSection[];
}

interface Props {
  date: string;
  onBack: () => void;
}

export function BriefDetail({ date, onBack }: Props) {
  const { data: brief, loading, error } = useFetch<Brief>(`/api/briefs/${date}`);

  return (
    <div className="cs-stack">
      <Button variant="ghost" icon="chevL" className="cs-start" onClick={onBack}>
        Back to Briefs
      </Button>

      {loading && <p className="ss-muted">Loading...</p>}
      {error && <Banner tone="bad">Error: {error}</Banner>}

      {brief && (
        <>
          <PageHeader
            title={brief.title}
            actions={
              <a
                className="ss-btn ss-btn-primary"
                href={`/api/briefs/${date}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View PDF
              </a>
            }
          >
            {brief.subtitle && (
              <>
                {brief.subtitle}
                <br />
              </>
            )}
            <span className="ss-small ss-muted">{date}</span>
          </PageHeader>

          {brief.sections.map((section, i) => (
            <Panel key={i} title={section.heading}>
              {section.body && <p className="cs-body">{section.body}</p>}

              {section.items && section.items.length > 0 && (
                <ul className="ss-rows">
                  {section.items.map((item, j) => (
                    <li
                      key={j}
                      className={`cs-item ${item.urgent ? 'cs-urgent' : ''} ${item.highlight ? 'cs-highlight' : ''}`}
                    >
                      {item.urgent && <Icon name="bell" size={15} label="Urgent" />}
                      {item.checkbox && (
                        <span className="cs-box" role="img" aria-label="Checkbox" />
                      )}
                      {item.time && <span className="ss-small cs-time">{item.time}</span>}
                      <span className="grow">
                        {item.label}
                        {item.note && (
                          <span className="ss-small ss-muted cs-note">{item.note}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ))}
        </>
      )}
    </div>
  );
}

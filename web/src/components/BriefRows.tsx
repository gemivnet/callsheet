import React from 'react';

export interface BriefSummary {
  date: string;
  title: string;
  subtitle: string | null;
  sections: number;
}

interface Props {
  briefs: BriefSummary[];
  onOpen: (date: string) => void;
  showSections?: boolean;
}

/** Briefs as rows that open the brief. */
export function BriefRows({ briefs, onOpen, showSections }: Props) {
  return (
    <ul className="ss-rows">
      {briefs.map((brief) => (
        <li key={brief.date}>
          <button type="button" className="cs-open" onClick={() => onOpen(brief.date)}>
            <span className="grow">
              {brief.title}
              {brief.subtitle && <span className="sub">{brief.subtitle}</span>}
              {showSections && <span className="sub">{brief.sections} sections</span>}
            </span>
            <span className="ss-small ss-muted cs-date">{brief.date}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

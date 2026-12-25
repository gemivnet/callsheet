import React from 'react';
import { Icon } from 'stylesheet/react';
import type { IconName } from 'stylesheet/react';

/* Connector checks send the terminal's symbol, color codes included, so match on the symbol. */
const MARKS: [string, IconName, string, string][] = [
  ['\u2713', 'check', 'good', 'Passed'],
  ['\u2717', 'close', 'bad', 'Failed'],
  ['\u26a0', 'bell', 'warn', 'Warning'],
  ['\u2139', 'info', 'info', 'Note'],
];

export function CheckIcon({ icon }: { icon: string }) {
  const mark = MARKS.find(([symbol]) => icon.includes(symbol));
  if (!mark) return <span>{icon}</span>;
  const [, name, tone, label] = mark;
  return (
    <span className={`cs-${tone}`}>
      <Icon name={name} label={label} />
    </span>
  );
}

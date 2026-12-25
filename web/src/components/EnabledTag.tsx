import React from 'react';
import { Tag } from 'stylesheet/react';

export function EnabledTag({ enabled }: { enabled: boolean }) {
  return <Tag tone={enabled ? 'good' : undefined}>{enabled ? 'Enabled' : 'Disabled'}</Tag>;
}

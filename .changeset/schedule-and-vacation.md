---
"callsheet": patch
---

Scheduling fixes. The scheduler uses the config's `timezone` from the start, instead of the container's zone; a `CRON_SCHEDULE` that was shifted to make up for the container's zone needs to go back to local time. An evening run caught up after midnight is produced once, not every fifteen minutes. Vacation dates typed without leading zeros work, a single range without the list dash is accepted, and an entry that can never apply is logged.

---
"callsheet": patch
---

A run that fails while saving or rendering is recorded and sends the failure alert, and the scheduler no longer starts the whole run again every fifteen minutes. A brief that fails before the model is called also sends the alert. Stray errors from the budget library no longer stop the Docker container. A config with a syntax error says so, with the line, instead of "Config not found".

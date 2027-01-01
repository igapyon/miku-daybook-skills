# Schedule workflow

For a request to register, change, or cancel an individual schedule, run `experiments/schedule-bpmn/ScheduleMaintenance.bpmn` from the same definition root as the startup definition. Use the same runtime and task response protocol, with a fresh run directory and the resolved daybook root as `--work-dir`. Use [Add or update a schedule](operations.md#add-or-update-a-schedule) and the rules below for record decisions and writes. Weekly rollover and Issue intake keep their existing routes. If the definition or runtime is unavailable before a write, report the missing component and follow the ordinary procedure directly. After a possible write, verify the affected records and links before retrying.

For schedules, use `status: scheduled` or `status: cancelled`. Keep cancellation separate from the user's participation decision; cancelled events stay in the source records but are omitted from generated day-plans. Read [records.md](records.md) for legacy handling.

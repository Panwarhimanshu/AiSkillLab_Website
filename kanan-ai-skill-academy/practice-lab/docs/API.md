# API contract

Default base URL http://127.0.0.1:4000. JSON, no-cache. Except public and internal routes require Authorization: Bearer <Supabase access token>. Use UUID Idempotency-Key on start and submit. Preserve key for retries of same intent. The backend determines user, spreadsheet and scores.

| Method | Endpoint | Input / output |
| --- | --- | --- |
| GET | /health | Public health, mode, remote enabled, mock LMS |
| GET | /v1/me | Entitlement, consent, connection, availability |
| POST | /v1/oauth/google/start | Empty JSON -> authorization_url and binding cookie |
| GET | /v1/oauth/google/callback | Public code + state + binding cookie -> fixed redirect |
| GET | /v1/oauth/google/status | connected |
| POST | /v1/oauth/google/disconnect | Local grant disabled; provider revocation attempted |
| GET | /v1/sessions/current | session or null |
| POST | /v1/labs/sheets-essentials-v1/sessions | mode official or remote, idempotency key |
| GET | /v1/sessions/:id | Owned session, task instructions, assigned URL |
| POST | /v1/sessions/:id/events | event_id, event_type, task_id, visible (optional, consented) |
| POST | /v1/sessions/:id/tasks/:taskId/attempts | Empty JSON, idempotency key -> attempt_id, job_id |
| GET | /v1/attempts/:id/result | Owned attempt/job state, score, feedback |
| GET | /v1/sessions/:id/analytics | Latest tasks, attempts, event counts, estimates |
| POST | /v1/sessions/:id/viewer-token | Single-use ws_url and expires_in |
| POST | /v1/sessions/:id/end | End official or mark remote ending and close viewer |
| WS | /viewer/:id?ticket=... | Origin checked, one-use ticket, binary RFB only |

Internal worker calls use x-internal-key from N8N_INTERNAL_KEY. Operator calls use separate OPERATOR_KEY. Do not expose either in browser.

| Method | Endpoint | Contract |
|---|---|---|
| POST | /internal/jobs/claim | Empty -> job_id null or job_id,lease_token,run_count |
| POST | /internal/jobs/:id/run | lease_token -> completed/review/retry/dead_letter/already_applied |
| POST | /internal/grades/sync | mock_acknowledged count |
| POST | /internal/maintenance | expired count |
| GET | /internal/operator/sessions | List open resources |
| POST | /internal/operator/sessions/:id/remote-ready | worker_ref, isolated_worker_confirmed:true |
| POST | /internal/operator/sessions/:id/cleanup | cleanup_confirmed:true |
| POST | /internal/operator/sessions/:id/reconcile | reconciliation_confirmed:true |

HTTP codes 200 success or duplicate, 201 active session, 202 provisioning/pending, 400 invalid, 401 auth, 403 forbidden, 404 missing/not owned, 409 state/slot conflicts, 429 limits, 502 provider, 503 dependency, 303 OAuth fixed redirect. API rejects user-supplied arbitrary upstream URLs, unapproved tasks and forged grades. Only the separate local sample service adds fixture edit endpoints.

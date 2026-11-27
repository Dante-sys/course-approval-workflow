# Course Review Desk

A Vue 3 / TypeScript portfolio prototype for reviewing a partner institution's course proposal. It demonstrates decisions and workflow rules rather than syllabus generation. All example records and institutions are fictional.

## Run locally

Requires Node.js 22.12+ (or Node 24) and npm.

```sh
npm install
npm run dev
npm test
npm run build
```

Open the URL printed by Vite. The development app needs no server database, credentials, or external services.

## Try the workflow

1. Select **Applied Statistics** and submit it for review.
2. Request changes with an empty note to see the validation feedback, then add a reason.
3. Resubmit and approve the course. Reload to check persistence.
4. Use the status summary, status selector, or title/ID/institution search to filter the queue.

| Actor | Requirement | Acceptance criterion |
| --- | --- | --- |
| Coordinator | Submit a draft or revised course | Status changes to In review; history records the transition |
| Reviewer | Return a pending course with feedback | A blank reason is rejected; a valid reason is visible in history |
| Reviewer | Approve a pending course | Approved status has no further action in this prototype |
| Coordinator | Find a course after reload | Results match search and status; saved decisions survive a reload |

The decision model in `src/workflow.ts` is separate from the UI and tested with Node's test runner. This demo uses browser storage for synthetic data, not an authenticated multi-user database. Server-side permissions, a durable audit log, and synchronization with a university system are deliberately out of scope.

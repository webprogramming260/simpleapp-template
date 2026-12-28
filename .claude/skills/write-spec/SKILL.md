---
name: write-spec
description: Turn an app idea into specs/app.md by interviewing the person. Use when starting a new app from this template, when specs/app.md is missing, or when the person wants to change what the app does.
---

# Write the spec

The spec is the person's design. Your job is to ask what they haven't decided, not to decide it for them.

1. Read `specs/TEMPLATE.md` and `specs/examples/shared-feed-reader.md` for the level of detail. If `specs/app.md` exists, you're changing it, not starting over.
2. Ask about what the idea leaves open, a few questions at a time, most important first: who uses it and why; what it stores; who can see, add, change and delete each thing; which outside services it needs. Suggest a default with each question.
3. Keep the first version small: one to four entities. Move the rest to "Not in this version" and say so.
4. Check that it fits. This architecture has no server. If the idea needs payments, long-running jobs, or live updates many times a second, say that plainly before going on.
5. Write `specs/app.md` from the template. Fill in every cell of the permission table. Write acceptance criteria as things a person can do and see, and include what happens when things go wrong.
6. Read it back looking for gaps: an entity no page shows, a page with no criterion, a "no" that nobody could test, what happens to someone's things when they delete their account.
7. Show the person the permission table, the criteria and any open questions, and ask them to change or approve them. Set `Status: approved` only once they have.

Then offer the `build-app` skill.

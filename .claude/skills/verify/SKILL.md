---
name: verify
description: Prove that the app meets its spec - run every check, match acceptance criteria to tests, review security, and look at the app in a browser. Use before calling work finished, before opening a pull request, and when asked whether something works.
---

# Verify

1. Run `npm run check`. Fix the code, not the check.
2. Make a table of every acceptance criterion in `specs/app.md`, with the test that covers it and whether it passes. Write the missing tests. Say plainly which criteria only a person or the live site can confirm.
3. Compare the spec's permission table with the policies and `tests/db/`, cell by cell.
4. Read the whole diff as a reviewer who wants to break it:
   - Can someone act as another person, or read private rows through a join, count, function or error message?
   - Does text or a link from a person or another site reach the page as HTML, or as a `javascript:` address?
   - Is there a secret in the code, in a `VITE_` variable, or in git?
   - What happens with an empty list, a very long title, a double click, and no connection?
   - Is there code nothing uses, or an entry added to an allowlist without a reason?
5. Look at it. Run `npm run dev` and open each page, at phone and desktop width, signed out and signed in. Use the keyboard. If you have no browser tool, take Playwright screenshots and look at those.
6. Check that `README.md` and `docs/architecture.md` describe this app as it is now, with nothing left over from the template or the notes example.
7. Report: the criteria table, what you fixed, and what is not verified. Never report a check you didn't run.

Then ask the person to try it, and give them two or three questions they should be able to answer about how it works, such as "what stops Ben from deleting Ana's note?"

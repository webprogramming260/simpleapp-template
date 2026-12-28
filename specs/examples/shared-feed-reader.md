# Shared Feed Reader

Status: example (use it to try out the factory)

## Purpose

A class or group of friends keeps one shared list of RSS and Atom feeds. Everyone reads the same articles and recommends the good ones to each other.

## Things it stores

| Thing | Fields (type, limits) | Belongs to |
| --- | --- | --- |
| Feed | url (http or https, up to 500, unique), title (1–200), site link, last refreshed, last error | The person who added it |
| Article | feed, guid (unique within its feed), title (1–300), link (http or https), summary (plain text, up to 1,000), published date | Its feed |
| Recommendation | article, note (up to 280); one per person per article | The person who made it |
| Read mark | article; one per person per article | The person who read it |

## Who can do what

| Thing | Signed out | Signed in | Owner | Admin |
| --- | --- | --- | --- | --- |
| Feed | see: yes. add, change, delete: no | see, add: yes. change, delete: no | delete: yes. change: no | delete any |
| Article | see: yes. add, change, delete: no | same as signed out | – | same as signed out |
| Recommendation | see: yes. add, change, delete: no | see, add: yes. change, delete others': no | change, delete: yes | delete any |
| Read mark | nothing | nothing of other people's | see, add, delete: yes | nothing of other people's |

Only the `refresh-feed` Edge Function writes articles, and the title, site link and refresh details of a feed. The app never does.

## Pages

| Address | What it shows | Who |
| --- | --- | --- |
| `/` | The newest 100 articles from all feeds, with recommendation counts; unread ones stand out | Everyone |
| `/recommended` | Recommended articles, latest recommendation first, with notes | Everyone |
| `/feeds` | The feeds, when each was last refreshed, and any error; add and delete | Everyone; adding needs an account |
| `/feeds/:id` | One feed's articles | Everyone |
| `/articles/:id` | Summary, link to the original, recommendations | Everyone |

## Acceptance criteria

1. A visitor who isn't signed in sees the newest articles from every feed, newest first.
2. When a signed-in person adds a feed address, its title and articles appear without reloading the page.
3. Adding an address that isn't a feed shows a message saying so, and saves nothing.
4. Adding a feed that is already on the list says it's already there.
5. An address on a private network (such as `http://127.0.0.1/`) is refused.
6. Refreshing a feed adds only new articles; nothing appears twice.
7. When a feed can't be reached, its old articles stay, and `/feeds` shows the error and when it last worked.
8. A signed-in person recommends an article with a note, and everyone sees the note and the new count. They can edit or remove it.
9. Opening an article marks it read for that person only, and it is still read on their other devices.
10. Nobody can see what someone else has read, not even an admin.
11. HTML and scripts in a feed show as plain text and never run. Links that aren't http or https are dropped.
12. Deleting a feed removes its articles, recommendations and read marks.
13. Deleting an account removes that person's recommendations and read marks. Feeds they added stay.
14. It works at phone width with one hand: nothing scrolls sideways.

## Outside services

The feeds. Browsers can't read most of them directly, because the sites don't send CORS headers, so an Edge Function (`refresh-feed`) fetches and parses them with `safeFetch`. Tests use saved feed files, never live sites.

## Not in this version

Private feeds, folders, full article text, notifications, automatic refresh on a schedule, comments.

## Look and feel

Name: Shared Feed Reader. Id: `shared-feeds`. "Read together." Dense, calm list; the title is the biggest thing in each row.

## Open questions

- Recommendations show no name, because the app stores only email addresses and those are private. Should people pick a display name?

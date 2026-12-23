# Notes for AI agents working on my portfolio

## Commits

- Commit straight to `main`. No new branches.
- Make small commits, one per change or feature, not one big commit.
- **Show me the commit messages first** and wait for my OK before committing.
- **Ask before pushing.**

### How to write commit messages

Write them the way I do in this repo: `feat:` then a short, plain, mostly lowercase description of what changed. Keep it to one line, around 50 characters (under ~90). Join two things with `+`. A casual word like "yay" or "tehe" is fine.

Good:

```
feat: added the github links for all projects
feat: birthday dinner photo as the last hero photo
feat: resume pop-up is now a grey folder, AI/ML in front and backend at the back
feat: too much lag in chrome, improve ux experience + reword my intro
```

Not like this:

- Too long: no explanations after `->`, no lists of every detail. That's my SoCurious style, not this repo's.
- Too vague: `feat: updates`, `feat: fixes`. I can't tell what changed.
- Formal or jargon-heavy wording.

Use `feat:` for new things and changes (most commits), `fix:` or `chore:` for bug fixes, `style:` for look-only tweaks, `perf:` for speed (like re-encoding videos). No scope in brackets.

## Other ways I like to work

- **Comment things out instead of deleting them** when I say to remove something, so it's easy to bring back.
- **Fonts:** Lato (`var(--font-lato)`) for titles and labels, Cantarell (`var(--font-sans)`) for body text. Only use weights that ship: Cantarell 400/700, Lato 300/400/700/900 (never 500 or 600).
- **Checking changes:** run the type check and `npm run build`. Don't drive a browser; I check the look myself.
- **I change my mind a lot:** follow my latest instruction, and keep a way back (commented-out code or a saved patch) for bigger changes.

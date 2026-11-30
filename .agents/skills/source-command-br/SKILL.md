---
name: "source-command-br"
description: "Migrated source command `br`"
---

# source-command-br

Use this skill when the user asks to run the migrated source command `br`.

## Command Template

# Create Branch, Commit, and PR

Creates a new branch from current changes, commits everything, and opens a pull request.

## Steps

1. Check git status to see what's changed
2. Create a new branch if not already on a feature branch (branch name derived from changes)
3. Stage all changed/untracked files (excluding secrets)
4. Commit with a descriptive message
5. Push to remote
6. Create a PR against the `update` branch (default base for this repo)

## Rules

- Never commit `.env`, credential files, `lambda/bundle/`, `lambda/*.zip`, or files matching secret patterns
- Branch naming: `feature/`, `fix/`, or `refactor/` prefix
- Commit format: `type(scope): description`
- PR body includes summary and test plan

## Execute

Run these steps now for the current working directory:

```bash
# 1. Show current state
git status
git diff
git checkout -b <branch relevant to changes>      

# 2. Stage relevant files (not secrets)
git add <specific files>

# 3. Commit
git commit -m "type(scope): description

Co-Authored-By: Codex Sonnet 4.6 <noreply@anthropic.com>"

# 4. Push
git push -u origin HEAD

# 5. Create PR against update branch
gh pr create --base update --title "..." --body "..."
```

Analyze the actual changes and generate an appropriate branch name, commit message, and PR description automatically.

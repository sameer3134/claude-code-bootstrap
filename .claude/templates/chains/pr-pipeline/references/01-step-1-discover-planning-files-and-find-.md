# Step 1: Discover planning files and find ready PRs

_Reference example for the `01-step-1-discover-planning-files-and-find-` section. Loaded on demand from the main file._

```bash
# PR map (has Branch_Name column)
grep -rl "Branch_Name" --include="*.csv" \
  --exclude-dir=node_modules --exclude-dir=.git \
  --exclude-dir=venv --exclude-dir=.venv \
  . 2>/dev/null | head -1

# Tasks CSV (has Task_ID column)
grep -rl "Task_ID" --include="*.csv" \
  --exclude-dir=node_modules --exclude-dir=.git \
  --exclude-dir=venv --exclude-dir=.venv \
  . 2>/dev/null | head -1

# PRD / spec
grep -rl "## Stories\|## Requirements\|## Goals\|## Overview" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Architecture reference
grep -rl "3-layer\|ABC interface\|layer model\|service layer" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Issues / lessons learned
grep -rl "Known Issues\|ISSUE-\|Prevention rule\|Root cause" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Progress / status
grep -rl "## Done\|## In progress\|Status as of\|## Milestone" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Domain glossary
grep -rl "Domain Glossary\|canonical definition\|\[inferred" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1
```

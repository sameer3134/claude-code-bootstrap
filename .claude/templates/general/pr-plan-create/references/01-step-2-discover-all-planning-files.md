# Step 2: Discover all planning files

_Reference example for the `01-step-2-discover-all-planning-files` section. Loaded on demand from the main file._

```bash
# Tasks CSV (has Task_ID column)
grep -rl "Task_ID" --include="*.csv" \
  --exclude-dir=node_modules --exclude-dir=.git \
  --exclude-dir=venv --exclude-dir=.venv \
  . 2>/dev/null | head -1

# PRD / spec (has story or requirements sections)
grep -rl "## Stories\|## Requirements\|## Goals\|## Overview" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Architecture reference
grep -rl "3-layer\|ABC interface\|layer model\|service layer" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Issues / lessons learned log
grep -rl "Known Issues\|ISSUE-\|Prevention rule\|Root cause" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Progress / status file
grep -rl "## Done\|## In progress\|Status as of\|## Milestone" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1

# Domain glossary
grep -rl "## Auth\|## Authorisation\|Domain Glossary\|canonical definition" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.claude \
  . 2>/dev/null | head -1
```

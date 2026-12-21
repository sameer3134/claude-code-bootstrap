# Step 1 — Parse diff (if provided)

_Reference example for the `01-step-1-parse-diff-if-provided` section. Loaded on demand from the main file._

```powershell
python -c "
import sys, json, re, subprocess
from pathlib import Path

arg = '$ARGUMENTS'.strip()
changed_files = []
diff_text = ''

# Case 1: explicit .diff / .patch file
if arg.endswith(('.diff', '.patch')) and Path(arg).exists():
    diff_text = Path(arg).read_text(encoding='utf-8', errors='replace')

# Case 2: git diff range or keyword
elif arg in ('staged', '--staged', '--cached'):
    diff_text = subprocess.run(['git', 'diff', '--staged'], capture_output=True, text=True).stdout
elif re.match(r'^[\w./~^-]+\.\.[\w./~^-]+$', arg) or re.match(r'^[0-9a-f]{6,}$', arg):
    diff_text = subprocess.run(['git', 'diff', arg], capture_output=True, text=True).stdout
elif not arg or arg in ('HEAD', 'diff'):
    diff_text = subprocess.run(['git', 'diff', 'HEAD'], capture_output=True, text=True).stdout

# Extract changed file paths from diff
if diff_text:
    for m in re.finditer(r'^\\+\\+\\+ b/(.+)$', diff_text, re.MULTILINE):
        changed_files.append(m.group(1).strip())
    changed_files = list(dict.fromkeys(changed_files))  # dedup, preserve order
    print(f'DIFF: {len(changed_files)} changed files')
    for f in changed_files:
        print(f'  {f}')
else:
    print('NO_DIFF: reviewing target as directory/path')

Path('.graphify_review_diff.json').write_text(json.dumps({
    'changed_files': changed_files,
    'has_diff': bool(diff_text),
    'diff_text': diff_text[:8000] if diff_text else '',  # first 8k for agent context
}))
"
```

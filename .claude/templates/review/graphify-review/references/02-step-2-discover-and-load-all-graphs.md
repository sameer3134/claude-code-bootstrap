# Step 2 — Discover and load all graphs

_Reference example for the `02-step-2-discover-and-load-all-graphs` section. Loaded on demand from the main file._

```powershell
python -c "
import json
from pathlib import Path
from networkx.readwrite import json_graph
import networkx as nx

# Discover all graphs
graph_paths = list(Path('.').rglob('graphify-out/graph.json'))
if not graph_paths:
    print('ERROR: No graphify graphs found in any subdirectory.')
    print('Run: /graphify <service-path>  (e.g. /graphify system-server)')
    raise SystemExit(1)

print(f'Found {len(graph_paths)} graph(s):')
for p in graph_paths:
    print(f'  {p}')

# Load changed files scope (from Step 1)
diff_info = json.loads(Path('.graphify_review_diff.json').read_text()) if Path('.graphify_review_diff.json').exists() else {'changed_files': [], 'has_diff': False}
changed_files = set(diff_info.get('changed_files', []))

all_god_nodes = []
all_cross_layer = []
graph_summaries = []

for graph_path in graph_paths:
    service_name = graph_path.parts[-3] if len(graph_path.parts) >= 3 else str(graph_path)
    try:
        G = json_graph.node_link_graph(json.loads(graph_path.read_text(encoding='utf-8')), edges='links')
    except Exception as e:
        print(f'  WARN: Could not load {graph_path}: {e}')
        continue

    # Scope god nodes to changed files if diff available
    if changed_files:
        # Find nodes that belong to changed files or are neighbours of them
        relevant_nodes = set()
        for nid, d in G.nodes(data=True):
            sf = d.get('source_file', '')
            if any(sf.endswith(cf) or cf.endswith(sf) for cf in changed_files):
                relevant_nodes.add(nid)
        # Add 1-hop neighbours
        neighbours = set()
        for nid in relevant_nodes:
            neighbours.update(G.neighbors(nid))
        scoped_nodes = relevant_nodes | neighbours
        god_pool = [(nid, d) for nid, d in G.nodes(data=True) if nid in scoped_nodes]
        god_pool.sort(key=lambda x: G.degree(x[0]), reverse=True)
        label = f'[DIFF-SCOPED] {service_name}'
    else:
        god_pool = sorted(G.nodes(data=True), key=lambda x: G.degree(x[0]), reverse=True)
        label = service_name

    top_gods = god_pool[:8]
    for nid, d in top_gods:
        all_god_nodes.append({
            'service': service_name,
            'label': d.get('label', nid),
            'degree': G.degree(nid),
            'source_file': d.get('source_file', ''),
            'in_diff': any(d.get('source_file','').endswith(cf) for cf in changed_files),
        })

    # Cross-layer edges
    for u, v, d in G.edges(data=True):
        src = G.nodes[u].get('source_file', '') or ''
        tgt = G.nodes[v].get('source_file', '') or ''
        parts_u = [p for p in src.replace('\\\\', '/').split('/') if p]
        parts_v = [p for p in tgt.replace('\\\\', '/').split('/') if p]
        layer_u = parts_u[2] if len(parts_u) > 2 else ''
        layer_v = parts_v[2] if len(parts_v) > 2 else ''
        if layer_u and layer_v and layer_u != layer_v:
            in_diff = (any(src.endswith(cf) for cf in changed_files) or
                       any(tgt.endswith(cf) for cf in changed_files))
            all_cross_layer.append({
                'service': service_name,
                'from': f'{G.nodes[u].get(\"label\",u)} ({layer_u})',
                'to': f'{G.nodes[v].get(\"label\",v)} ({layer_v})',
                'confidence': d.get('confidence', ''),
                'in_diff': in_diff,
            })

    graph_summaries.append(f'{service_name}: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges')

# Save combined context
ctx = {
    'graph_summaries': graph_summaries,
    'god_nodes': all_god_nodes,
    'cross_layer_edges': all_cross_layer[:40],  # cap at 40 to avoid token bloat
    'changed_files': list(changed_files),
    'has_diff': diff_info.get('has_diff', False),
    'diff_snippet': diff_info.get('diff_text', ''),
}
Path('.graphify_review_ctx.json').write_text(json.dumps(ctx, indent=2))

print()
print('=== COMBINED GRAPH CONTEXT ===')
for s in graph_summaries:
    print(f'  {s}')
print()
print(f'God nodes (top {min(8,len(all_god_nodes))}):')
for g in all_god_nodes[:8]:
    diff_tag = ' [IN DIFF]' if g['in_diff'] else ''
    print(f'  [{g[\"service\"]}] {g[\"label\"]} — degree {g[\"degree\"]} — {g[\"source_file\"]}{diff_tag}')
print()
print(f'Cross-layer edges: {len(all_cross_layer)} total (showing up to 15):')
for e in all_cross_layer[:15]:
    diff_tag = ' [IN DIFF]' if e['in_diff'] else ''
    print(f'  [{e[\"service\"]}] {e[\"from\"]} --> {e[\"to\"]} [{e[\"confidence\"]}]{diff_tag}')
"
```

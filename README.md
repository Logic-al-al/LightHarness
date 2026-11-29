# LightHarness

Static research project website. Serve the repository with `python -m http.server 8000`.

## Version checkpoint

The complete website before the typography and visual hierarchy update is preserved in commit
`734551c`, tagged `snapshot/pre-visual-refinement-2026-11-29`.

To open that version in a separate directory without replacing the current files:

```powershell
git worktree add ..\LightHarness-before-visual snapshot/pre-visual-refinement-2026-11-29
```

## Visual system

- Linux Libertine: large editorial headings, paper title, and wordmark.
- System sans serif: navigation, controls, body copy, figure labels, and metrics.
- Tabular numerals: measurements, tables, and model metadata.
- Dark green: the selected state for every scene, edit, comparison, application, and ablation control.
- Gold: LightHarness results and primary actions.
- Shared image cards: 8px corners, 1px borders, titles above the image, and descriptions below.

The opening scene lab and application comparison are the main image showcases.
Method, measurement, and resource sections use quieter surfaces and a compact internal rhythm.


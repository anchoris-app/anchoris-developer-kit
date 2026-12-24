# Anchoris Developer Kit

**Open formats. Open interfaces. Private by default.**

Your knowledge should outlive any app. This repository contains small, inspectable, local-first tools for user-owned documents, portable evidence and AI workflows. It is the companion to [Anchoris Open Technology](https://anchoris.app/open-source).

## What's here

| Resource | Purpose | Status |
| --- | --- | --- |
| [anchoris.mjs](anchoris.mjs) | Validate and render evidence; parse small Markdown/CSV/TSV samples; exact decimal-column sums; retrieval scoring and basic Skill header validation | Standalone reference implementation |
| [schema.json](schema.json) and [example.json](example.json) | Portable evidence format 0.1 and a fictional project handoff | Draft interchange format |
| [mcp.py](mcp.py) | Discover read-only MCP tools and optionally request a scoped search, history or installed Skill | Example; discovery verified against the 0.2.1 macOS release binary |
| [Official Skills](skills/) | Eight free workflow instructions bundled in Anchoris 0.2.1 | Exact instruction files from the release source |
| [Decision-check example](examples/decision-check/SKILL.md) | A minimal Skill template for preserving uncertainty in source-based decisions | Teaching example, not an installable package |

This kit is independent of the proprietary desktop application. The draft evidence format is not the internal encrypted Context Pack store and cannot import into the app yet. All examples are synthetic. The tools do not upload workspace data.

## Quick start

Clone this repository or choose **Code → Download ZIP**. From the repository root, use Node.js 24 or later:

```bash
node anchoris.mjs
```

The module runs 15 checks and renders the fictional example. It requires no npm install, network connection, AI model or Anchoris account.

```js
import { sample, validate, render, parse, sumCents, score } from "./anchoris.mjs";
console.log(validate(sample));
console.log(render(sample));
console.log(sumCents(parse("item,amount\ntrain,12.30\nbus,4.25", "csv"), "amount"));
console.log(score(["proposal", "amendment"], ["proposal"], ["private"], 5));
```

The byte budget covers excerpt text, not serialization or model tokens. The JSON Schema checks shape; the validator also checks cross-references, unique IDs and UTF-8 limits. Neither proves the text was actually in the original source. Reopen originals before relying on evidence. Never place secrets, protected content, or identifying paths in a pack intended for sharing.

The small Markdown parser identifies lines and ATX heading markers. CSV/TSV support bounded quoted fields and return source line ranges by starting line. Table sums require a single decimal column with up to two fractional digits and one unit; no formulas, spreadsheet recalculation, currency conversion, arbitrary code execution or Office/PDF/OCR parsing is provided by this standalone kit. The scoring helper evaluates supplied IDs, not the desktop retrieval engine.

## Connect an AI client

For a protocol-only preview, run Python 3.10 or later:

```bash
python3 mcp.py --dry-run
```

On macOS with Anchoris 0.2.1 installed:

```bash
python3 mcp.py
```

This starts the app's stdio MCP bridge and lists tool names. Discovery alone does not grant access to any files. Follow the [connection guide](https://anchoris.app/connect) and enable only the workspace access you intend. Try a search in a fictional workspace:

```bash
python3 mcp.py --search "fictional research note"
```

The optional `--history` and `--skill` arguments request read-only data by relative path or installed ID. Output is local terminal text that can contain retrieved content; review it before sharing. The sample does not enable access, scan directories, or write files. Read-only MCP access does not imply the external AI provider processes the evidence locally.

Discovery has been tested against the signed 0.2.1 release binary on macOS; live authorized search, history and Skill retrieval are separate integration checks. The sample is not an official production SDK.

## Anchoris Skills

[Read the eight included Skill instructions](skills/README.md). Skills describe workflows and source verification. They are not executable plugins, credentials or access grants. Installing third-party instructions into Anchoris requires the application's supported, signed distribution and review process. No public marketplace upload is enabled by this kit.

## Verify, contribute and maintain

Run `node anchoris.mjs`, `node --test tests/*.test.mjs` and `python3 mcp.py --dry-run`. The two-source fixture preserves the confirmed June 12 date and the distinct proposed June 19 date. See [changelog](CHANGELOG.md), [security reporting](SECURITY.md), [contribution guide](CONTRIBUTING.md), and [trademark guidance](TRADEMARKS.md). [Developer Preview](https://anchoris.app/developers) explains supported and planned features.

## License and contributions

This kit, draft schema, sample files and bundled Skill instructions in this repository are available under [Apache License 2.0](LICENSE). Anchoris trademarks and the desktop application are outside that grant. Other Anchoris repositories have their own terms; check their licenses separately.

Use synthetic or anonymized examples when reporting issues. Do not attach private workspace files, local paths, authentication material or unreviewed AI output. Send [a GitHub issue](https://github.com/anchoris-app/anchoris-developer-kit/issues/new) describing the minimal reproducible problem.

[Open Technology](https://anchoris.app/open-source) · [Anchoris](https://anchoris.app/) · [GitHub organization](https://github.com/anchoris-app)

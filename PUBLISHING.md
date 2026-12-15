# Publishing Agentic AI 101

The ready-to-serve site starts at [docs/index.html](docs/index.html). The HTML, fonts, scripts, diagrams and screenshots live under `docs/`. There is no web build step on GitHub. The Python agents, ADK Web, Phoenix and MCP Inspector run on each learner’s computer.

## Preview

Open `docs/index.html` directly to read the lessons. To test browser storage and the copy buttons over HTTP, run this from the repository root.

```bash
python3 -m http.server 8001 --bind 127.0.0.1 --directory docs
```

Open <http://127.0.0.1:8001/>. This leaves ports 8000 and 6006 available for ADK and Phoenix. Stop the preview with Ctrl+C. Keep the server scoped to `docs/` so it cannot serve the root `.env` file.

## Enable GitHub Pages

1. Include the updated Markdown, `docs/` files, `scripts/build_site.py`, `scripts/site/` and this guide in your commit. Keep `docs/.nojekyll`. Review the staged files for secrets and private data before pushing to `main`.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/docs**, then **Save**. See [GitHub’s instructions for selecting a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Once GitHub finishes the deployment, open the link shown in Pages. For this repository the default address is `https://aleimar.github.io/Agentic-AI-101/`. Check **Start workshop** and **Checkpoints** before sharing the link.

Links to lesson pages and media are relative. Source file links point to this repository on GitHub because the Python files are outside the site. If you fork the course, update `REPO` in `scripts/build_site.py` and the clone command in `docs/00-setup.md`.

## Edit and rebuild

Use the workshop environment from [setup](docs/00-setup.md). The generator uses packages already pinned in `requirements.txt`. It reads the README, lessons and site templates. No model key or running workshop server is needed.

```bash
source .venv/bin/activate
python scripts/build_site.py
python scripts/build_site.py --check
```

- Edit the overview and lesson order in [README.md](README.md). Keep its three-column lesson table. Edit lesson content in `docs/*.md`. A label after the code fence language sets the caption above the copy button.
- Follow the [capture guide](docs/images/README.md) to update screenshots. For an additional checkpoint, include the PNG in a lesson, follow it with an italic caption, and add its filename stem and title to `CAPTURES` in the generator.
- Change shared layout in `scripts/site/` and behavior or styling in `docs/assets/workshop.js` and `docs/assets/workshop.css`. The generator writes the HTML pages and `docs/assets/search-index.js`. Include those outputs in the same commit as their sources.
- The check verifies generated content, internal links, section anchors and screenshot references. Search runs in the browser. Only manually completed lesson numbers are stored in local storage. Students can click a completed lesson’s button again to undo it.

## Visual assets

All ten instructional screenshots are live application captures. The cover illustration has a separate [artwork record](scripts/site/artwork.md). The locally served DM Sans and Plus Jakarta Sans files include their licenses in `docs/assets/fonts/`.

### Refresh the agent animation

The [interactive example](https://aleimar.github.io/Agentic-AI-101/#what-youll-build) and the [README GIF](docs/images/agent-components.gif) share the [drawing and captions](docs/images/agent-components.svg) and [animation code](docs/assets/agent-demo.js). The website starts paused when the browser requests reduced motion. Students can use the arrows to read one step at a time.

Only maintainers who edit the animation need to export the GIF. The following commands use Node.js, npm and FFmpeg on macOS or Linux. They install the renderer in a temporary directory outside the workshop. Run them at the repository root with the workshop environment active.

```bash
(
  set -e
  tools_dir="$(mktemp -d)"
  trap 'rm -rf "$tools_dir"' EXIT
  npm install --prefix "$tools_dir" --no-save playwright-core@1.66.0
  export PLAYWRIGHT_BROWSERS_PATH="$tools_dir/browsers"
  "$tools_dir/node_modules/.bin/playwright-core" install --only-shell chromium
  NODE_PATH="$tools_dir/node_modules" node scripts/site/render-gif.cjs
)
python scripts/build_site.py
python scripts/build_site.py --check
```

Review all four steps and include the SVG, GIF, animation script and rebuilt `docs/index.html` together when publishing.

"""Build the static GitHub Pages workshop from the README and lesson Markdown."""

import argparse
import json
import re
import struct
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

from jinja2 import Environment, FileSystemLoader, select_autoescape
from markdown_it import MarkdownIt
from markdown_it.token import Token
from markupsafe import Markup
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
REPO = "https://github.com/Aleimar/Agentic-AI-101"
TEMPLATES = Environment(
    loader=FileSystemLoader(ROOT / "scripts/site"),
    autoescape=select_autoescape(),
    trim_blocks=True,
    lstrip_blocks=True,
)
MD = MarkdownIt("commonmark", {"html": False}).enable("table")
ICONS = ["rocket", "brain", "wrench", "route", "pulse", "plug", "terminal"]
CAPTURES = {
    "adk-web-first-run": "First calculator result",
    "adk-web-memory": "Memory across two messages",
    "adk-web-tool-result": "Study time with breaks",
    "phoenix-gateway": "Gateway alias",
    "phoenix-trace-overview": "Calculator trace",
    "phoenix-tool-details": "Tool arguments and result",
    "phoenix-slow-tool": "One-second delay",
    "mcp-inspector-tools": "Tools in MCP Inspector",
    "mcp-inspector-result": "Direct MCP result",
    "phoenix-python-runner": "Python runner trace",
}


def clean_heading(text):
    return re.sub(r"^[^\w]+", "", text).strip()


def slug(text):
    anchor = re.sub(r"[^\w -]", "", text.lower()).strip().replace(" ", "-")
    return f"step-{anchor}" if anchor[:1].isdigit() else anchor


def site_link(href):
    if urlsplit(href).scheme:
        return href
    path, separator, anchor = href.partition("#")
    if path == "../README.md":
        path = "index.html"
    elif path.startswith("../"):
        if not (DOCS / path).is_file():
            raise ValueError(f"Missing repository file {path}")
        path = f"{REPO}/blob/main/{path[3:]}"
    elif path.endswith(".md"):
        path = path[:-3] + ".html"
    return path + separator + slug(anchor)


def read_overview():
    """The README table controls lesson order, URLs, titles and outcomes."""
    source = (ROOT / "README.md").read_text(encoding="utf-8")
    rows = []
    for token in MD.parse(source):
        if token.type == "tr_open":
            rows.append([])
        elif rows and token.type == "inline" and token.level == 4:
            rows[-1].append(token)
        elif token.type == "table_close":
            break
    lessons = []
    for i, (label, change, outcome) in enumerate(rows[1:]):
        link = label.children[0].attrGet("href")
        title = re.sub(r"^\d+\.\s*", "", clean_heading(label.children[1].content))
        lessons.append(
            {
                "number": i,
                "title": title,
                "icon": ICONS[i % len(ICONS)],
                "file": Path(link).name,
                "url": Path(link).with_suffix(".html").name,
                "action": Markup(MD.renderInline(change.content)),
                "summary": outcome.content,
            }
        )
    if not lessons:
        raise ValueError("No chapters in the README table")
    # Read the introduction, diagram explanation and three-agent example
    # without tying the build to their exact wording.
    paragraphs = source.strip().split("\n\n")
    diagram = next(i for i, p in enumerate(paragraphs) if "agent-components.gif" in p)
    agents = next(p for p in paragraphs if "`hello_agent`" in p)
    return lessons, {
        "intro": paragraphs[1],
        "overview": Markup(MD.renderInline(paragraphs[diagram + 1])),
        "scene": Markup((DOCS / "images/agent-components.svg").read_text(encoding="utf-8")),
        "stages": Markup(MD.renderInline(agents)),
        "credit": paragraphs[-1],
    }


def code_block(tokens, idx, options, env):
    token = tokens[idx]
    language, _, custom_label = token.info.strip().partition(" ")
    source = token.content.rstrip("\n")
    if language == "mermaid":
        # The only Mermaid diagram is a gateway with three outgoing routes.
        nodes = re.findall(r"\[([^\]]+)\]", source)
        if len(nodes) != 5:
            raise ValueError(
                "Update the static gateway diagram to match the new routes."
            )
        return TEMPLATES.get_template("gateway.html").render(nodes=nodes)
    try:
        lexer = get_lexer_by_name("bash" if language == "dotenv" else language)
        code = highlight(source, lexer, HtmlFormatter(nowrap=True)).rstrip("\n")
    except ClassNotFound:
        code = escape(source)
    label = custom_label or {"dotenv": ".env", "bash": "Terminal"}.get(
        language, language
    )
    return (
        f'<div class="snippet" data-language="{escape(language)}"><div class="code-label">'
        + escape(label)
        + '</div><pre tabindex="0"><code>'
        + code
        + "</code></pre></div>"
        + "\n"
    )


MD.renderer.rules["fence"] = code_block


def figure(image, caption, page, gallery):
    path = image.attrGet("src")
    pic = {"src": path, "alt": image.content, "caption": caption, "id": Path(path).stem}
    if path.endswith(".png"):
        data = (DOCS / path).read_bytes()
        pic["width"], pic["height"] = struct.unpack(">II", data[16:24])
        pic.update(title=CAPTURES[pic["id"]], lesson=page["number"], url=page["url"])
        gallery.append(pic)
    return TEMPLATES.get_template("figure.html").render(pic=pic)


def article(page, gallery, search):
    source = (DOCS / page["file"]).read_text(encoding="utf-8")
    # The HTML footer supplies previous / next navigation.
    tokens = MD.parse(source.split("\n---\n\n[←")[0])
    title = re.sub(r"^\d+\.\s*", "", clean_heading(tokens[1].content))
    page.update(heading=title, sections=[])
    search.append([page["title"], title, page["url"], ""])
    output = []
    i = 3  # The title is rendered separately, above the article.
    while i < len(tokens):
        token = tokens[i]
        if token.type == "heading_open":
            heading = clean_heading(tokens[i + 1].content)
            anchor = slug(heading)
            token.attrSet("id", anchor)
            if token.tag == "h2":
                page["sections"].append((anchor, heading))
            heading_text = tokens[i + 1].children[0]
            heading_text.content = clean_heading(heading_text.content)
            search.append([page["title"], heading, page["url"] + "#" + anchor, ""])
        elif token.type == "inline":
            for child in token.children:
                if child.type == "link_open":
                    child.attrSet("href", site_link(child.attrGet("href")))
                if child.type in ("text", "code_inline"):
                    search[-1][3] += " " + child.content
        elif token.type == "fence":
            search[-1][3] += " " + token.info + " " + token.content
        elif token.type == "paragraph_open":
            children = tokens[i + 1].children
            if len(children) == 1 and children[0].type == "image":
                caption = ""
                if i + 5 < len(tokens) and tokens[i + 3].type == "paragraph_open":
                    next_text = tokens[i + 4].content
                    if next_text.startswith("*") and next_text.endswith("*"):
                        caption = next_text[1:-1]
                        i += 3
                html = figure(children[0], caption, page, gallery)
                output.append(Token("html_block", "", 0, content=html + "\n"))
                i += 3
                continue
        output.append(token)
        i += 1

    body = MD.renderer.render(output, MD.options, {})
    body = body.replace("<table>", '<div class="table-scroll" tabindex="0"><table>')
    page["body"] = Markup(body.replace("</table>", "</table></div>"))


class Links(HTMLParser):
    """Check links against the rendered pages, including GitHub project subpaths."""

    def __init__(self, html):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                if value in self.ids:
                    raise ValueError(f"Duplicate HTML id {value}")
                self.ids.add(value)
            elif key in ("href", "src") and value:
                self.links.append(value)


def check_links(files):
    pages = {
        name: Links(content)
        for name, content in files.items()
        if name.endswith(".html")
    }
    for name, page in pages.items():
        for href in page.links:
            url = urlsplit(href)
            if url.scheme:
                continue
            target = unquote(url.path) or name
            if (
                target.startswith("/")
                or ".." in Path(target).parts
                or target.endswith(".md")
            ):
                raise ValueError(f"{name} points outside Pages: {href}")
            if target not in files and not (DOCS / target).is_file():
                raise ValueError(f"Broken local link in {name}: {href}")
            if (
                url.fragment
                and target in pages
                and unquote(url.fragment) not in pages[target].ids
            ):
                raise ValueError(f"Broken anchor in {name}: {href}")


def build():
    lessons, overview = read_overview()
    pages = [
        *lessons,
        {
            "title": "Troubleshooting",
            "file": "troubleshooting.md",
            "url": "troubleshooting.html",
        },
        {"title": "Resources", "file": "references.md", "url": "references.html"},
    ]
    gallery, search = [], []
    for page in pages:
        article(page, gallery, search)
    if {pic["id"] for pic in gallery} != set(CAPTURES):
        raise ValueError("The screenshot list and chapters disagree.")
    for pic in gallery:
        search.append(
            ["Checkpoints", pic["title"], pic["url"] + "#" + pic["id"], pic["caption"]]
        )
    pages += [
        {"title": "Agentic AI 101", "url": "index.html"},
        {"title": "Checkpoints", "url": "checkpoints.html"},
    ]
    template = TEMPLATES.get_template("page.html")
    files = {
        page["url"]: template.render(
            page=page,
            lessons=lessons,
            overview=overview,
            repo=REPO,
            gallery=gallery,
        )
        + "\n"
        for page in pages
    }
    files["assets/search-index.js"] = (
        "window.workshopSearch = "
        + json.dumps(search, ensure_ascii=False, indent=1)
        + ";\n"
    )
    check_links(files)
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Fail if a generated file is out of date."
    )
    args = parser.parse_args()
    files = build()
    stale = []
    for name, content in files.items():
        path = DOCS / name
        if path.exists() and path.read_text(encoding="utf-8") == content:
            continue
        if args.check:
            stale.append(name)
        else:
            path.write_text(content, encoding="utf-8")
    if stale:
        raise SystemExit(
            "Run python scripts/build_site.py to refresh " + ", ".join(stale)
        )
    print(f"Verified links and anchors in {len(files) - 1} pages under docs/.")


if __name__ == "__main__":
    main()

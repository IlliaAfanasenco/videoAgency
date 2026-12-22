"""Check the HTTP responses a crawler actually receives. Requires Python 3."""
import argparse
import json
from urllib.parse import urljoin, urlsplit
from html.parser import HTMLParser
from urllib.request import urlopen
from xml.etree import ElementTree as ET

ORIGIN = "https://www.frame-no9.com"
LANGS = ("de", "en", "uk", "el")
PAGES = ("", "/about", "/portfolio", "/pricing", "/impressum", "/datenschutz")
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9",
      "x": "http://www.w3.org/1999/xhtml"}


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.ids = set()
        self.headings = []
        self.texts = {}
        self.field = None

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.add(values["id"])
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            self.headings.append(int(tag[1]))
        if tag in ("title", "h1") or (tag == "script" and values.get("type") == "application/ld+json"):
            self.field = tag
            self.texts.setdefault(tag, []).append("")
        if tag in ("meta", "link", "html", "main", "nav", "a"):
            self.tags.append((tag, dict(attrs)))

    def handle_data(self, data):
        if self.field:
            self.texts[self.field][-1] += data

    def handle_endtag(self, tag):
        if self.field == tag:
            self.field = None

    def select(self, tag, **attrs):
        return [row for name, row in self.tags
                if name == tag and all(row.get(k) == v for k, v in attrs.items())]


def require(condition, where, expectation):
    if not condition:
        raise ValueError(f"{where}: expected {expectation}")


def alternates(path):
    return {lang: f"{ORIGIN}/{lang}{path}" for lang in LANGS} | {
        "x-default": f"{ORIGIN}/de{path}"}


def check(base, preview):
    def get(path):
        url = base + path
        with urlopen(url, timeout=20) as res:
            require(res.url == url and res.status == 200, url, "direct HTTP 200")
            header = ",".join(res.headers.get_all("X-Robots-Tag", [])).lower()
            if preview:
                require("noindex" in header, url, "X-Robots-Tag noindex")
            else:
                require(not any(d in header for d in ("noindex", "nofollow", "none")),
                        url, "indexable HTTP headers")
            return res.read().decode()

    robots = {line.strip().lower() for line in get("/robots.txt").splitlines() if line.strip()}
    expected = {"user-agent: *", "disallow: /"} if preview else {
        "user-agent: *", "allow: /", "disallow: /api/", f"sitemap: {ORIGIN}/sitemap.xml"}
    require(robots == expected, "/robots.txt", expected)
    sitemap = ET.fromstring(get("/sitemap.xml"))
    require(sitemap.tag == f"{{{NS['s']}}}urlset", "/sitemap.xml", "a sitemap urlset")
    paths = {f"/{lang}{page}" for page in PAGES for lang in LANGS}
    listed = set()
    for entry in sitemap.findall("s:url", NS):
        url = entry.findtext("s:loc", namespaces=NS) or ""
        require(url.startswith(ORIGIN + "/"), url, ORIGIN)
        path = url[len(ORIGIN):]
        lang, _, suffix = path[1:].partition("/")
        suffix = "/" + suffix if suffix else ""
        require(lang in LANGS and (suffix in PAGES or suffix.startswith("/work/")), url, "public URL")
        require(path not in listed, url, "unique sitemap entry")
        listed.add(path)
        links = entry.findall("x:link", NS)
        expected = alternates(suffix)
        require(len(links) == len(expected) and
                {link.get("hreflang"): link.get("href") for link in links
                 if link.get("rel") == "alternate"} == expected, url, "reciprocal sitemap hreflang")
        paths.update(f"/{l}{suffix}" for l in LANGS)
    require(listed == (set() if preview else paths), "/sitemap.xml", "complete route coverage")

    documents = {}
    titles = set()
    descriptions = set()
    assets = set()

    def page(path, request_path):
        lang, _, suffix = path[1:].partition("/")
        head = Head()
        head.feed(get(request_path))
        require(head.select("html", lang=lang), request_path, f"html lang={lang}")
        if path == request_path:
            documents[path] = head
            title = head.texts.get("title", [])
            desc = [t.get("content") for t in head.select("meta", name="description")]
            for values, seen in ((title, titles), (desc, descriptions)):
                require(len(values) == 1 and values[0] and values[0] not in seen,
                        path, "unique non-empty page metadata")
                seen.add(values[0])
            require(head.select("main") and head.select("nav"), path, "server-rendered landmarks")
            require(head.headings[:1] == [1] and head.headings.count(1) == 1
                    and head.texts["h1"][0].strip() and all(b <= a + 1 for a, b in
                    zip(head.headings, head.headings[1:])), path, "ordered H1–H6")
            for attr, key in (("property", "og:image"), ("name", "twitter:image")):
                require(any(t.get("content", "").startswith(ORIGIN + "/")
                            for t in head.select("meta", **{attr: key})), path, key)
            require(head.select("link", rel="icon"), path, "favicon")
            for tag_name, attrs in head.tags:
                if tag_name in ("meta", "link"):
                    value = str(attrs).lower()
                    require(not any(token in value for token in ("localhost", "127.0.0.1",
                            ".vercel.app", "example.com", "frame-agency-test")), path,
                            "public metadata without development URLs")
            for tag in head.select("link", rel="icon") + head.select("meta", property="og:image"):
                assets.add(urljoin(ORIGIN, tag.get("href") or tag["content"]))
            require(head.select("meta", name="twitter:card", content="summary_large_image"),
                    path, "large Twitter card")
            if not suffix:
                nodes = [node for script in head.texts.get("script", [])
                         for node in json.loads(script).get("@graph", [])]
                require({"Organization", "WebSite"} <= {n["@type"] for n in nodes
                        if n.get("url") == ORIGIN}, path, "site structured data")
        canonical = [tag.get("href") for tag in head.select("link", rel="canonical")]
        require(canonical == [ORIGIN + path], request_path, f"canonical {ORIGIN}{path}")
        links = [tag for tag in head.select("link", rel="alternate") if "hreflang" in tag]
        expected = alternates("/" + suffix if suffix else "")
        require(len(links) == len(expected) and
                {tag["hreflang"]: tag.get("href") for tag in links} == expected,
                request_path, "complete hreflang")
        robots = [tag.get("content", "").lower() for tag in head.select("meta", name="robots")]
        require(robots == ["noindex, nofollow" if preview else "index, follow"],
                request_path, "matching robots meta")
        if not preview:
            for tag in head.select("meta", name="googlebot"):
                require(not any(d in tag.get("content", "").lower() for d in
                                ("noindex", "nofollow", "none")), request_path, "indexable googlebot meta")

    for path in sorted(paths):
        page(path, path)
    for asset in assets:
        require(asset.startswith(ORIGIN + "/"), asset, "production media URL")
        with urlopen(base + asset[len(ORIGIN):], timeout=20) as res:
            require(res.status == 200 and res.headers.get_content_maintype() == "image"
                    and res.read(1), asset, "accessible image")
    edges = {path: set() for path in paths}
    for path, doc in documents.items():
        for link in doc.select("a"):
            target = urlsplit(urljoin(ORIGIN + path, link.get("href", "")))
            if target.hostname != urlsplit(ORIGIN).hostname:
                continue
            destination = target.path if target.path not in ("", "/") else "/de"
            require(destination in documents, path, f"known destination {destination}")
            if target.fragment:
                require(target.fragment in documents[destination].ids, path,
                        f"existing anchor {destination}#{target.fragment}")
            edges[path].add(destination)
    reachable = set()
    pending = ["/de"]
    while pending:
        path = pending.pop()
        if path not in reachable:
            reachable.add(path)
            pending.extend(edges[path] - reachable)
    require(reachable == paths, "/de", f"internal links to {paths - reachable}")
    page("/de/portfolio", "/de/portfolio?filter=drone-aerial")
    for root in ([base, "https://frame-no9.com"] if base == ORIGIN else [base]):
        with urlopen(root + "/", timeout=20) as res:
            require(res.url == base + "/de", root, f"redirect to {base}/de")
    print(f"SEO OK for {base}: {len(paths)} pages, portfolio filter, redirects, robots.txt and sitemap.xml")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default=ORIGIN)
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()
    check(args.base.rstrip("/"), args.preview)

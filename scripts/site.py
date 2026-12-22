"""Build a self-contained project-subpath-safe gallery from checked media."""
import json
import shutil
import subprocess
from html import escape
from pathlib import Path
from string import Template
from PIL import Image

root = Path("build/site")
root.mkdir(parents=True, exist_ok=True)
subprocess.run(["scripts/sleigh.sh"], check=True)
base = "https://github.com/ArtColony/vectrex/blob/main/"
shutil.copy("site-src/gallery.css", root)
blocks = []
sections = {
    "museum": ("profiles", "Historical displays"),
    "geometry": ("art", "Geometric art"),
    "dwell": ("physics", "Display physics"),
    "budget": ("games", "The vector arcade"),
    "scope": ("lab", "Scientific instruments"),
    "type": ("letters", "Typography"),
    "synth": ("agora", "Agora instruments"),
    "first-light": ("stills", "Still works"),
    "xy": ("motion", "Short films"),
    "alphabet": ("studies", "Type & calibration"),
}
shutil.copy("gallery/physics/studio.ps", root)
for n, art in enumerate(json.loads(Path("gallery/manifest.json").read_text()), 1):
    if art["id"] in sections:
        if n > 1:
            blocks.append("</section>")
        anchor, title = sections[art["id"]]
        blocks.append(f'<section id="{anchor}"><h2>{title}</h2>')
    name, key, image = escape(art["title"]), art["id"], art["image"]
    video = art.get("video")
    for path in [image] + ([video] if video else []):
        file = Path("build") / path
        if not 4096 < file.stat().st_size < 30_000_000:
            raise ValueError(file)
        shutil.copyfile(file, root/path)
    with Image.open(root/image) as pic:
        if list(pic.size) != art["size"] or pic.convert("L").getextrema()[1] < 100:
            raise ValueError(image)
    ps = Path(art["source"])
    shutil.copy(ps, root)
    media = f'<a href="{image}"><img loading="lazy" src="{image}?v=3" alt="{name}" width="1200" height="800"></a>'
    meta = art["profile"]
    links = f'<a href="{image}">Full size</a>'
    if video:
        info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams",
                                                  "-of", "json", root/video]))["streams"]
        expected = ["h264", "aac"] if "audio" in art else ["h264"]
        if [s["codec_name"] for s in info] != expected:
            raise ValueError(video)
        for stream in info:
            if abs(float(stream["start_time"])) > .03 or abs(float(stream["duration"])-art["duration"]) > .04:
                raise ValueError("sync "+video)
        if [info[0]["width"],info[0]["height"]] != art["size"] or int(info[0]["nb_frames"]) != art["fps"]*art["duration"]:
            raise ValueError("dimensions or frame count "+video)
        meta += f' · {art["duration"]}s · ' + ("Sound" if "audio" in art else "Silent")
        media = f'<video controls preload="none" playsinline aria-label="{name}" poster="{image}?v=3" src="{video}?v=3"></video>'
        links = f'<a href="{video}" download>MP4</a><a href="{image}">Poster</a>'
    links += f'<a href="{ps.name}" download>PostScript</a>'
    if ps.parent.name == "physics":
        links += f'<a href="{base}docs/physics-gallery.md#{key}">Notes ↗</a>'
    if "audio" in art:
        links += f'<a href="{base}{art["audio"]["source"]}">Score ↗</a>'
    blocks.append(f"""<article id="{key}">{media}
      <div><small>{n:02} &nbsp; / &nbsp; {meta}</small><h3>{name}</h3>
      <p>{escape(art["description"])}</p>
      <div class="links">{links}</div>
      <code><a href="{base}README.md#render">Rebuild</a> &nbsp; python scripts/render.py {key}</code></div>
    </article>""")
blocks.append("</section>")
html = Template(Path("site-src/index.html").read_text()).substitute(
    exhibits="\n".join(blocks),
    directory="\n".join(f'<a href="#{anchor}">{label}</a>' for anchor, label in sections.values()))
(root/"index.html").write_text(html)

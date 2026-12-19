# Sinh ../index.html tu index.src.html (the tro, anh trong game, avatar, icon mang xa hoi).
# Chay:  python _src/build_index.py        (khong can tham so; chay tu dau cung duoc)
# Sua chu / bo cuc: sua index.src.html roi chay lai. Sua danh sach: GAMES, INGAME, FACES, MORE ben duoi.
import re, sys, html, os

_here = os.path.dirname(os.path.abspath(__file__))
tpl_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(_here, "index.src.html")
icons_dir = sys.argv[2] if len(sys.argv) > 2 else os.path.join(_here, "icons")
out_path = sys.argv[3] if len(sys.argv) > 3 else os.path.join(_here, "..", "index.html")
tpl = open(tpl_path, encoding="utf-8").read()

# Tranh man tai tro (Assets/Resources/UI/GameThemes) + ten tieng Anh theo loc_en.json
GAMES = [("KeoCo", "Tug of War"), ("ThaDieu", "Kite Flying"), ("DapNieu", "Pot Smash"), ("NhayBaoBo", "Sack Race"),
         ("BanBi", "Marbles"), ("CauCa", "Fishing"), ("BitMatBatDe", "Blind Man's Bluff"), ("RongRan", "Dragon Snake")]
# Anh chup trong game (store 18/12) dat canh tranh de khach thay game that
INGAME = [("06", "Jump Rope"), ("09", "Lily Pad Hop"), ("03", "Kite Glide")]
# Chi nhan vat NGUOI CHOI CHON DUOC: 2 nhan vat dau (TutorialUI: na, bom) + slot Character khong hidden trong progression.json
FACES = "na bom hoa hoangtu sen cam dao ty may pao mai loc bi".split()
MORE = [("01", "The village gate"), ("10", "New Year clothes"), ("08", "Orders from the villagers"), ("04", "The village at night")]


def shot(k, alt, sizes, cap=None):
    img = (f'<img src="img/shots/s{k}.webp" srcset="img/shots/s{k}_m.webp 800w, img/shots/s{k}.webp 1280w" sizes="{sizes}" '
           f'width="1280" height="590" alt="{html.escape(alt)}" loading="lazy">')
    c = f"<figcaption>{html.escape(cap)}</figcaption>" if cap else ""
    return f'<figure class="frame" data-r>{img}{c}</figure>'


games = "".join(
    f'<figure class="gcard"><img src="img/games/{k}.webp" srcset="img/games/{k}_s.webp 400w, img/games/{k}.webp 640w" '
    f'sizes="(max-width: 640px) 70vw, 330px" width="640" height="357" alt="{html.escape(n)}" loading="lazy" draggable="false">'
    f"<figcaption>{html.escape(n)}</figcaption></figure>" for k, n in GAMES)
ingame = "".join(shot(k, n + " in the game", "(max-width: 860px) 92vw, 360px", n) for k, n in INGAME)
more = "".join(shot(k, a, "(max-width: 860px) 46vw, 270px") for k, a in MORE)
faces = "".join(f'<li><img src="img/chars/{k}.webp" width="192" height="192" alt="" loading="lazy"></li>' for k in FACES)


def icon(m):
    svg = open(f"{icons_dir}/{m.group(1)}.svg", encoding="utf-8").read()
    return "".join(re.findall(r"<path[^>]*/>", svg))


out = (tpl.replace("{{GAMES}}", games).replace("{{INGAME}}", ingame).replace("{{AVATARS}}", faces).replace("{{MORE}}", more))
out = re.sub(r"\{\{ic:(\w+)\}\}", icon, out)
assert "{{" not in out
open(out_path, "w", encoding="utf-8", newline="\n").write(out)
print("ok", len(out))

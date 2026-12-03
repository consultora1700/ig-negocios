# Subtítulos del reel 06 desde palabras.json (Whisper medium): corrige palabras y une cifras («53 ,8» → «53,8»).
import json, re
W = json.load(open("palabras.json"))
FIX = {"pones.": "ponés.", "necesitas": "necesitás", "compras": "comprás", "pagas": "pagás", "carga": "cargas", "hacia": "y", "guinaldo,": "aguinaldo:", "brutos,": "Brutos,",
       "super": "súper", "vendes": "vendés", "mira": "mirá", "recuperas": "recuperás", "hazé": "hacé", "Coméntalo.": "Comentalo.", "dólares.": "dólares.", "día?": "DIA?", }
toks = []
for w in W:
    x = w["text"]
    if toks and re.fullmatch(r",\d+", x): toks[-1]["text"] += x; toks[-1]["end"] = w["end"]; continue
    toks.append({"text": FIX.get(x, x), "start": w["start"], "end": w["end"]})
# placas de capítulo dichas como número; «11» + «%» van juntos
for k, t in enumerate(toks):
    sig = toks[k + 1]["text"] if k + 1 < len(toks) else ""
    if t["text"] == "Uno." and sig == "Lo": t["text"] = "Uno:"
    if t["text"] == "2." and sig == "La": t["text"] = "Dos:"
    if t["text"] == "mal,": t["text"] = "mal."
    if t["text"] == "3." and sig == "Si": t["text"] = "Tres:"
    if sig.startswith("%"): t["text"] += sig; toks[k + 1]["text"] = ""
toks = [t for t in toks if t["text"]]
def fmt(t, sig):
    x = t["text"]; m = re.match(r"^(\d[\d,]*)(.*)$", x)
    if not m: return x
    num, resto = m.groups()
    if resto.startswith("%"): return f"<em>{num} %</em>{resto[1:]}"
    if sig.startswith("millon") or sig.startswith("millón"): return f"<em>${num}</em>{resto}"
    if sig == "pesos": return f"<em>${num}</em>"
    return x
POST = {"<em>$53,8</em> millones de": "<em>USD 53,8</em> millones de", "<em>$17,6</em> millones.": "<em>$17.600.000</em>.", "<em>$1,3</em> millones.": "<em>$1.300.000</em>.",
        "el 100.": "el <em>100 %</em>.", "<em>$100</em> pesos": "<em>$100</em>", "de cada <em>$100</em>": "de cada <em>$100</em>", "quedan 10 para": "quedan <em>$10</em> para", "casi 4": "casi <em>$4</em>",
        "saca <em>$1</em> millón 600": "saca <em>$1.600.000</em>", "Casi 3 sueldos": "Casi <em>3 sueldos</em>"}
SUB, cur = [], []
def cerrar():
    global cur
    if cur:
        out = []
        for k, t in enumerate(cur):
            sig = cur[k + 1]["text"] if k + 1 < len(cur) else ""
            out.append(fmt(t, sig))
        txt = " ".join(out)
        for a, b in POST.items(): txt = txt.replace(a, b)
        SUB.append([round(cur[0]["start"] - 0.05, 2), txt]); cur = []
for t in toks:
    if cur and (len(cur) >= 4 or t["start"] - cur[-1]["end"] > 0.45): cerrar()
    cur.append(t)
    if re.search(r"[.?:]$", t["text"]) or (re.search(r",$", t["text"]) and len(cur) >= 2): cerrar()
cerrar()
SUB = [x for k, x in enumerate(SUB) if not (x[1] == "mil." and SUB[k - 1][1].endswith("</em>"))]
for x in SUB:
    if x[1] == "saca <em>$1.600.000</em>": x[1] += "."
json.dump(SUB, open("../video/assets/subtitulos.json", "w"), ensure_ascii=False, indent=0)
print(len(SUB)); [print(s) for s in SUB]

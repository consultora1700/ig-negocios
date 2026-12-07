# Subtítulos del reel 07 desde palabras.json (Whisper medium): corrige palabras y une cifras («2 .000» → «2.000»).
import json, re
W = json.load(open("palabras.json"))
FIX = {"pones.": "ponés.", "necesitas": "necesitás", "compras": "comprás", "pagas": "pagás", "carga": "cargas", "hacia": "y", "Ginaldo,": "aguinaldo:", "Recupieras": "Recuperás",
       "fíjate": "fijate", "hazé": "hacé", "Coméntalo.": "Comentalo.", "grido.": "Grido.", "grido?": "Grido?", "Més": "Mes", "gasto": "gastos", "dividió": "divididos", "Tu": "Tus",
       "pesos.": "pesos,", "mercadería,": "mercadería.", "Grido,": "Grido,"}
toks = []
for w in W:
    x = w["text"]
    if toks and re.fullmatch(r"\.\d+\.?,?", x) and re.match(r"^\d", toks[-1]["text"]): toks[-1]["text"] += x; toks[-1]["end"] = w["end"]; continue
    toks.append({"text": FIX.get(x, x), "start": w["start"], "end": w["end"]})
for k, t in enumerate(toks):
    sig = toks[k + 1]["text"] if k + 1 < len(toks) else ""
    if t["text"] == "1." and sig == "Lo": t["text"] = "Uno:"
    if t["text"] == "2." and sig == "Un": t["text"] = "Dos:"
    if t["text"] == "3." and sig == "Llega": t["text"] = "Tres:"
    if t["text"] == "Con" and sig == "la" and toks[k + 2]["text"] == "primera": t["text"] = "con"
    if t["text"] == "16.300.000.": t["text"] = "16: $300.000."
    if t["text"] == "15.0.": t["text"] = "15: $0."
    if t["text"] == "¿Vendas": t["text"] = "vendas"
    if t["text"] == "vendas?": t["text"] = "vendas."
    if t["text"] == "¿A" and sig == "cuánto": t["text"] = "A"
    if t["text"] == "kilo?": t["text"] = "kilo."
    if t["text"] == "¿Cuántos": t["text"] = "Cuántos"
    if t["text"] == "local?": t["text"] = "local,"
    if t["text"] == "¿Y" and sig == "cuánto": t["text"] = "Y"
    if t["text"] == "pesos?": t["text"] = "pesos."
toks = [t for t in toks if t["text"]]
def fmt(t, sig):
    x = t["text"]; m = re.match(r"^(\d[\d.,]*?)([.,:?]*)$", x)
    if not m: return x
    num, resto = m.groups()
    if sig.startswith("millon") or sig.startswith("millón"): return f"<em>${num}</em>{resto}"
    if sig.startswith("pesos"): return f"<em>${num}</em>"
    return x
POST = {"<em>$7.700.000</em>": "<em>$7.700.000</em>", "7.700.000.": "<em>$7.700.000</em>.", "<em>$100</em> pesos": "<em>$100</em>", "quedan 46.": "quedan <em>$46</em>.", "kilos.": "kilos.",
        "16: $300.000.": "16: <em>$300.000</em>.", "15: $0.": "15: <em>$0</em>.", "queda uno.": "queda <em>$1 millón</em>.", "4 por mes.": "<em>$4 millones</em> por mes.", "Casi 2.500 kilos.": "Casi <em>2.500 kilos</em>.",
        "45 kilos": "<em>45 kilos</em>", "2.000 heladerías": "<em>2.000</em> heladerías", "un millón más": "<em>$1 millón</em> más", "casi 8": "casi <em>$8</em>", "deja 48": "deja <em>$48</em>", "de cada 100": "de cada <em>$100</em>", "Mes por mes": "mes por mes", "de cada <em>$100</em>,": "de cada <em>$100</em>."}
SUB, cur = [], []
def cerrar():
    global cur
    if cur:
        out = [fmt(t, cur[k + 1]["text"] if k + 1 < len(cur) else "") for k, t in enumerate(cur)]
        txt = " ".join(out)
        for a, b in POST.items(): txt = txt.replace(a, b)
        SUB.append([round(cur[0]["start"] - 0.05, 2), txt]); cur = []
for t in toks:
    if cur and (len(cur) >= 4 or t["start"] - cur[-1]["end"] > 0.45): cerrar()
    cur.append(t)
    if re.search(r"[.?:]$", t["text"]) or (re.search(r",$", t["text"]) and len(cur) >= 2): cerrar()
cerrar()
json.dump(SUB, open("../video/assets/subtitulos.json", "w"), ensure_ascii=False, indent=0)
for s in SUB: print(s)

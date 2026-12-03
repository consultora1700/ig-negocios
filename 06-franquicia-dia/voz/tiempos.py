# Marcas de tiempo del reel 06 a partir de palabras.json (Whisper medium sobre voz.wav ya apretada)
import json, re, unicodedata
W = json.load(open("palabras.json"))
def norm(s):
    s = ''.join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)
toks = [norm(w["text"]) for w in W]
K = [("pregunta","pero la pregunta"),("cap1","uno lo que"),("necesitas","para abrir"),("casa","y tu casa"),("aCambio","a cambio"),("nadie","y aca esta"),("noTuya","esa mercaderia"),
("vos","vos no"),("comision","y te pagan"),("exfranq","un ex"),("conto","conto que"),("cap2","2 la cuenta"),("tomemos","tomemos una"),("dia5","unos 5"),("once","el 11"),("mucho","parece mucho"),
("empleados","pero con eso"),("cargas","con carga"),("luz","la luz de"),("iibb","ingresos brutos"),("pierde","y lo que se pierde"),("cuenta","dia cuenta todo"),("quedan","te quedan casi"),
("sueldos","casi 3 sueldos"),("nadaMal","nada mal"),("cap3","3 si vende"),("mira","mira que pasa"),("v150","150 millones"),("v140","140"),("v130","130"),("v120","y con 120"),("gratis","trabajaste todo"),
("bajo","la venta bajo"),("ganancia","tu ganancia"),("porque","por que porque"),("cien","de cada 100"),("diez","a vos te"),("punto","y cada punto"),("entonces","entonces por que"),("reves","porque la cuenta tambien"),
("pusiste","pusiste 30"),("recuperas","si la tienda vende bien"),("pocas","pocas inversiones"),("mitad","y casi la mitad"),("trabajo","una tienda es"),("cuatro","cuatro tiendas"),
("antes","antes de firmar"),("c1","cuanto te pagan"),("c2","cuanto vendio"),("c3","y como se"),("despues","despues"),("gastos","tus gastos fijos"),("minimo","ese es el minimo"),("abririas","abririas un"),("seguime","seguime para")]
i = 0; T = {"gancho": 0.0}
for k, f in K:
    f = f.split()
    while i < len(toks) and toks[i:i + len(f)] != f: i += 1
    if i >= len(toks): raise SystemExit("no encuentro " + k)
    T[k] = W[i]["start"]
T["fin"] = round(W[-1]["end"] + 0.6, 2)
json.dump(T, open("tiempos.json", "w"), indent=0)
open("../video/assets/tiempos.js", "w").write("// generado por voz/tiempos.py — no editar a mano\nexport const T = " + json.dumps(T) + ";\n")
print(T)

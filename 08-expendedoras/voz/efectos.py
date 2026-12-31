"""Efectos del reel 08 (expendedoras), suaves según EDICION.md: whoosh en cada cambio de escena, zumbido de la máquina,
«bip» de cobro con QR, tic en cada línea del ticket, golpe grave en cifras clave y sellos, tic-tac del reloj de 24 h,
contador de meses, monedas cuando cobra el vendedor. Salida: voz/efectos-crudos.wav"""
import numpy as np, wave, json
SR = 48000; DUR = 138.0; N = int(SR * DUR); x = np.zeros(N); rng = np.random.default_rng(8)
T = json.load(open("tiempos.json"))
def add(t, s):
    i = int(max(0, t) * SR); s = s[: max(0, N - i)]; x[i:i + len(s)] += s
def banda(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
def whoosh(d=0.42, a=0.5): n = int(d * SR); t = np.linspace(0, 1, n); return a * banda(n, 300, 5000) * np.sin(np.pi * t) ** 2.5
def tic(a=0.3): n = int(0.08 * SR); t = np.arange(n) / SR; return a * (banda(n, 2500, 7000) * np.exp(-t * 400) + 0.7 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 45))
def golpe(a=0.55): n = int(0.6 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 7) + 0.25 * banda(n, 2000, 9000) * np.exp(-t * 18))
def sello(a=0.6): n = int(0.4 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 110 * t) * np.exp(-t * 14) + 0.5 * banda(n, 300, 3000) * np.exp(-t * 40))
def moneda(a=0.28): n = int(0.7 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
def bip(a=0.22, f=2900): n = int(0.12 * SR); t = np.arange(n) / SR; return a * np.sign(np.sin(2 * np.pi * f * t)) * 0.5 * np.exp(-t * 25) * (1 - np.exp(-t * 900))
def tictac(a=0.12, f=3200): n = int(0.03 * SR); t = np.arange(n) / SR; return a * np.sin(2 * np.pi * f * t) * np.exp(-t * 300)
def zumbido(d, a=0.05): n = int(d * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, np.minimum(t / 0.6, (d - t) / 0.6))
def caida(a=0.35): n = int(0.5 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 85 * t) * np.exp(-t * 18) + 0.4 * banda(n, 800, 4000) * np.exp(-t * 25))
# cambios de escena (los mismos cortes que ESC en index.html)
for k in ["sale", "cobra", "entonces", "normal", "dos", "segundo", "fiebre", "porEso", "vos"]: add(T[k] - 0.25, whoosh())
add(T["mientras"] - 0.2, whoosh(0.5, 0.35))
# apertura: la máquina encendida en la cuadra
add(0.0, zumbido(T["sale"] + 0.5, 0.06)); add(0.4, golpe(0.6))
add(T["ocho"] + 0.3, sello(0.65))                                             # sello «SE PAGA EN 6–8 MESES»
add(T["sale"] + 0.3, golpe(0.5))                                              # US$10.000
for k in ["noEmp", "noAlq", "noCierra"]: add(T[k] + 0.25, tic(0.35))         # chips tachados
# una venta: alguien compra, cobra con QR, cae el producto
add(T["cobra"] + 0.4, bip(0.2)); add(T["cobra"] + 0.58, bip(0.2, 3400)); add(T["cobra"] + 1.2, caida())
for k in ["c4000", "merc", "lugar", "mp"]: add(T[k] + 0.25, tic())
add(T["quedan1200"] + 0.3, golpe()); add(T["pagar"] + 0.6, golpe(0.6))
# el reloj de 24 h: tic-tac mientras gira la aguja
add(T["v78"] + 0.1, golpe(0.7))
t = T["cada18"]
while t < T["invente"] - 0.3: add(t, tictac(0.1 if int(t * 2) % 2 else 0.07)); t += 0.5
for k in ["tarde", "manana", "domingo", "todos"]: add(T[k] + 0.1, tic(0.25))
add(T["v7080"] + 0.1, golpe(0.6)); add(T["mejor"] + 0.2, sello(0.65))        # «EN EL MEJOR CASO»
add(T["normal"], zumbido(T["dos"] - T["normal"], 0.035))                     # máquina en el pasillo de oficinas
for k in ["v25", "factura", "te700"]: add(T[k] + 0.2, tic(0.3))
for i in range(12): add(T["recuperar"] + 0.4 + i * 0.13, tic(0.12))          # contador 0 → 23
add(T["recuperar"] + 2.1, golpe(0.55))
add(T["mal"] + 0.1, golpe(0.45))
for i in range(14): add(T["v10"] + 0.5 + i * 0.09, tic(0.09))                # contador gris 23 → 78
add(T["seis"] + 0.1, golpe(0.75))
# el que vende la máquina y el dueño del lugar
add(T["china"] + 0.2, tic(0.35))
for i in range(3): add(T["elCobra"] + 0.3 + i * 0.25, moneda(0.16))
for k in ["nota", "tambien"]: add(T[k] + 0.2, tic(0.25))
add(T["noPone"] + 0.2, tic(0.3)); add(T["mitad"] + 0.1, golpe(0.6))
for k in ["palas", "rio", "plata"]: add(T[k] + 0.1, tic(0.3))
add(T["consigue"] + 0.2, golpe(0.5))
# el método
add(T["lugarPrimero"] + 0.1, golpe(0.65)); add(T["despues"] + 0.1, tic(0.35))
for k in ["clinica", "fabrica", "terminal"]: add(T[k] + 0.1, tic(0.3))
add(T["porEso"], zumbido(T["vos"] - T["porEso"], 0.03))                      # máquina en la clínica de noche
add(T["mediaHora"] + 0.2, tic(0.3)); add(T["unAnio"] + 0.2, golpe(0.6))
add(T["noSuyas"] + 0.1, golpe(0.55))
add(T["seguime"] - 0.1, whoosh(0.6, 0.4))
x = x / max(1e-9, np.abs(x).max()) * 0.8
y = (np.repeat(x[:, None], 2, 1) * 32767).astype(np.int16)
w = wave.open("efectos-crudos.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close(); print("ok")

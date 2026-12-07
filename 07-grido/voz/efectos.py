"""Efectos del reel 07 (Grido), suaves según EDICION.md: whoosh en cada cambio de plano, golpe grave en placas y cifras clave,
tic en cada línea del ticket, «bip» de caja, golpe sordo por cada balde en la balanza, zumbido de freezers, lluvia en invierno. Salida: voz/efectos-crudos.wav"""
import numpy as np, wave, json
SR = 48000; DUR = 129.6; N = int(SR * DUR); x = np.zeros(N); rng = np.random.default_rng(7)
T = json.load(open("voz/tiempos.json"))
def add(t, s):
    i = int(t * SR); s = s[: max(0, N - i)]; x[i:i + len(s)] += s
def banda(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
def whoosh(d=0.42, a=0.5): n = int(d * SR); t = np.linspace(0, 1, n); return a * banda(n, 300, 5000) * np.sin(np.pi * t) ** 2.5
def tic(a=0.3): n = int(0.08 * SR); t = np.arange(n) / SR; return a * (banda(n, 2500, 7000) * np.exp(-t * 400) + 0.7 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 45))
def golpe(a=0.55): n = int(0.6 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 7) + 0.25 * banda(n, 2000, 9000) * np.exp(-t * 18))
def balde(a=0.4): n = int(0.35 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 16) + 0.35 * banda(n, 400, 2500) * np.exp(-t * 30))
def moneda(a=0.28): n = int(0.7 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
def bip(a=0.22): n = int(0.12 * SR); t = np.arange(n) / SR; return a * np.sign(np.sin(2 * np.pi * 2900 * t)) * 0.5 * np.exp(-t * 25) * (1 - np.exp(-t * 900))
def zumbido(d, a=0.05): n = int(d * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.4))
def lluvia(d, a=0.12): n = int(d * SR); t = np.arange(n) / SR; return a * banda(n, 900, 9000) * np.minimum(1, np.minimum(t / 1.5, (d - t) / 1.0))
def persiana(d=2.2, a=0.35): n = int(d * SR); t = np.arange(n) / SR; tr = banda(n, 600, 4000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * t))); return a * tr * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.3))
cortes = ["pregunta", "necesitas", "porcentaje", "compras", "precio", "tomemos", "kilos", "iva", "canon", "empleados", "alquiler", "quedan", "julio", "dosEmp", "peroAlq", "kilosTamb", "dosM", "todoDia", "siVende", "porque", "entonces", "fijate", "antes", "abririas"]
for k in cortes: add(T[k] - 0.2, whoosh())
for k in ["cap1", "cap2", "cap3"]: add(T[k], golpe(0.75))
add(0.5, golpe(0.6))
for i in range(9): add(T["porcentaje"] + 0.6 + i * 0.22 + 0.3, balde(0.32))     # 45 kg que caen en la balanza
for i in range(9): add(T["canon"] + 0.2 + i * 0.12 + 0.3, balde(0.22))
for i in range(9): add(T["kilosTamb"] + 0.2 + i * 0.12 + 0.3, balde(0.26))
add(T["precio"] + 0.9, golpe(0.5))                                              # candado
for i in range(16): add(T["tomemos"] + 0.4 + i * 0.2, bip(0.12))                # caja que cobra
for k in ["iva", "helado", "canon", "empleados", "alquiler", "luzF", "contador", "iibb", "posnet"]: add(T[k] + 0.3, tic())
for i in range(4): add(T["empleados"] + 0.15 + i * 0.22, tic(0.16))
add(T["alquiler"], zumbido(4.5)); add(T["peroAlq"], zumbido(3.0))
add(T["cap3"] + 0.6, lluvia(T["entonces"] - T["cap3"] - 0.6))                  # invierno
add(T["abririas"], lluvia(T["fin"] - T["abririas"]))
for k in ["quedan", "dosM", "empleado", "recuperas", "dosLoc"]: add(T[k] + 0.1, golpe())
for k in ["v18", "v16"]: add(T[k] + 0.1, tic(0.35))
add(T["v15"] + 0.1, golpe(0.8))
add(T["cien"] + 0.3, tic(0.45))
for i in range(12): add(T["porAnio"] + 0.3 + i * 0.12, tic(0.12))
for i in range(2): add(T["mil"] + 0.3 + i * 0.6, moneda(0.18))
for k in ["c1", "c2", "c3"]: add(T[k] + 0.2, tic(0.3))
add(T["minimo"], golpe(0.6))
add(T["abririas"] + 0.6, persiana())
x = x / max(1e-9, np.abs(x).max()) * 0.8
y = (np.repeat(x[:, None], 2, 1) * 32767).astype(np.int16)
w = wave.open("voz/efectos-crudos.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close(); print("ok")

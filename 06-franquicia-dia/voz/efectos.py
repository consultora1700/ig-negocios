"""Efectos del reel 06 (franquicia DIA), suaves según EDICION.md: whoosh en cada cambio de plano, golpe grave en placas y cifras clave,
tic en cada línea del ticket, «bip» de caja registradora en la venta, moneda en los contadores. Salida: voz/efectos-crudos.wav"""
import numpy as np, wave, json, re
SR = 48000; DUR = 141.6; N = int(SR * DUR); x = np.zeros(N); rng = np.random.default_rng(6)
T = json.load(open("voz/tiempos.json"))
def add(t, s):
    i = int(t * SR); s = s[: max(0, N - i)]; x[i:i + len(s)] += s
def banda(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
def whoosh(d=0.42, a=0.5): n = int(d * SR); t = np.linspace(0, 1, n); return a * banda(n, 300, 5000) * np.sin(np.pi * t) ** 2.5
def tic(a=0.3): n = int(0.08 * SR); t = np.arange(n) / SR; return a * (banda(n, 2500, 7000) * np.exp(-t * 400) + 0.7 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 45))
def golpe(a=0.55): n = int(0.6 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 7) + 0.25 * banda(n, 2000, 9000) * np.exp(-t * 18))
def moneda(a=0.28): n = int(0.7 * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
def bip(a=0.22): n = int(0.12 * SR); t = np.arange(n) / SR; return a * np.sign(np.sin(2 * np.pi * 2900 * t)) * 0.5 * np.exp(-t * 25) * (1 - np.exp(-t * 900))
def zumbido(d, a=0.05): n = int(d * SR); t = np.arange(n) / SR; return a * (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.4))
def persiana(d=2.2, a=0.35): n = int(d * SR); t = np.arange(n) / SR; tr = banda(n, 600, 4000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * t))); return a * tr * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.3))
cortes = ["pregunta", "necesitas", "aCambio", "nadie", "vos", "tomemos", "once", "empleados", "luz", "iibb", "pierde", "quedan", "gratis", "porque", "punto", "entonces", "pusiste", "mitad", "antes", "abririas"]
for k in cortes: add(T[k] - 0.2, whoosh())
for k in ["cap1", "cap2", "cap3"]: add(T[k], golpe(0.75))
add(0.5, golpe(0.6))                                  # cartel de la venta de DIA
add(T["casa"] + 0.35, golpe(0.7))                     # sello de garantía
for i in range(8): add(T["aCambio"] + 0.3 + i * 0.28, tic(0.18))   # se arma la tienda
for k in ["comision", "dia5"]: add(T[k] + 0.2, bip())
for i in range(14): add(T["tomemos"] + 0.4 + i * 0.2, bip(0.12))  # caja que cobra en el timelapse
for k in ["once", "empleados", "luz", "iibb", "pierde"]: add(T[k] + 0.5, tic())
for i in range(5): add(T["empleados"] + 0.15 + i * 0.22, tic(0.16))
add(T["luz"] + 0.2, zumbido(3.0))                      # heladeras
for k in ["conto", "quedan", "sueldos", "gratis", "recuperas", "cuatro"]: add(T[k] + 0.1, golpe())
for k in ["v150", "v140", "v130"]: add(T[k] + 0.1, tic(0.35))
add(T["v120"] + 0.1, golpe(0.8))
add(T["cien"] + 0.3, tic(0.45))                        # billete que se corta
add(T["punto"] + 0.4, tic(0.4))
for i in range(4): add(T["mitad"] + 0.6 + i * 0.55, moneda(0.16))
for k in ["c1", "c2", "c3"]: add(T[k] + 0.2, tic(0.3))
add(T["minimo"], golpe(0.6))
add(T["abririas"] + 0.6, persiana())
x = x / max(1e-9, np.abs(x).max()) * 0.8
y = (np.repeat(x[:, None], 2, 1) * 32767).astype(np.int16)
w = wave.open("voz/efectos-crudos.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close(); print("ok")

# 00 · Resumen: «Máquinas expendedoras: ¿cuánto te queda de verdad?» (2026-12-25)

Archivos de respaldo: 01-modelos-y-promesas · 02-costos (todos los supuestos) · 03-operadores-y-foros · 04-contexto.
Modelo: `modelo.py` (en esta misma carpeta).

## Supuestos base (detalle y fuentes en 02)
- **Máquina:** US$10.000 (Yellow Bear [F]) al oficial de $1.650, es decir **$16,5 M**. Sensibilidad con $10 M (ColVending [F]).
- **Ticket:** $4.000 [F Yellow Bear]. Escenarios: **malo 10 ventas/día · medio 25 · bueno 50**. El bueno da $6 M/mes, el techo que promete Yellow Bear.
- **Costos:** mercadería 55 % [S] · ubicación 10 % [S, rangos F: 0–30 %] · Mercado Pago 2 % [S sobre tasas F] · merma 2 % [S] · luz, conectividad y mantenimiento $90 mil [S] · nafta según visitas [S, precio F] · monotributo según categoría [F].
- **«Caja»** = lo que te queda antes de pagar la máquina y tu tiempo. **«Real»** = caja menos la amortización a 60 meses y menos tus horas a $7.000 [S sobre el salario de Comercio F].

## La cuenta de un mes: 1 máquina
| | Malo (10/día) | Medio (25/día) | Bueno (50/día) |
|---|---|---|---|
| **Facturación** | $1.200.000 | $3.000.000 | $6.000.000 |
| − Mercadería (55 %) | 660.000 | 1.650.000 | 3.300.000 |
| − Ubicación (10 %) | 120.000 | 300.000 | 600.000 |
| − MP + merma (4 %) | 48.000 | 120.000 | 240.000 |
| − Luz, conectividad, mantenimiento | 90.000 | 90.000 | 90.000 |
| − Nafta | 14.000 | 27.000 | 41.000 |
| − Monotributo | 56.000 (B) | 108.000 (E) | 318.000 (H) |
| **= Caja** | **$212.000** (US$129) | **$705.000** (US$427) | **$1.411.000** (US$855) |
| Caja / facturación | 18 % | 23 % | 24 % |
| **Recupero de la máquina** | **78 meses** | **23 meses** | **12 meses** |
| Tus horas al mes | 11 | 19 | 28 |
| − Amortización ($275 mil) y tus horas | | | |
| **= Ganancia real** | **−$139.000** | **+$293.000** | **+$939.000** |
| Lo que ganás por hora (caja − amortización) | −$5.800 | $22.000 | $40.000 |

**Sensibilidad por ubicación** (1 máquina, recupero malo/medio/bueno): con 0 %, 50 / 16 / 8 meses · con 10 %, 78 / 23 / 12 · con 20 %, 179 / 41 / 20.
**Con una máquina de $10 M** (ColVending) y un 10 % de ubicación: 47 / 14 / 7 meses.

## La cuenta de un mes: 3 máquinas ($49,5 M)
| | Malo | Medio | Bueno |
|---|---|---|---|
| **Facturación** | $3.600.000 | $9.000.000 | $18.000.000 |
| Facturación anual | $43,2 M | $108 M | $216 M |
| − Mercadería, ubicación, MP y merma (69 %) | 2.484.000 | 6.210.000 | 12.420.000 |
| − Fijos (×3) + nafta | 290.000 | 311.000 | 331.000 |
| − **Impuestos** | 130.000 (cat. F) | **702.000 (cat. K)** | **2.002.000 (fuera del monotributo: IVA + IIBB + contador)** |
| **= Caja** | **$696.000** (US$422) | **$1.777.000** (US$1.077) | **$3.247.000** (US$1.968) |
| **Recupero** | **71 meses** | **28 meses** | **15 meses** |
| Horas al mes | 19 | 36 | 52 |
| **Ganancia real** (− $825 mil de amortización − horas) | **−$266.000** | **+$702.000** | **+$2.058.000** |

**El escalón impositivo:** tres máquinas medianas dejan **$1,78 M**, contra **$2,11 M** de tres máquinas sueltas (3 × $705 mil). Facturar $108 M por año te manda a la **categoría K: $702 mil/mes contra $108 mil de una sola máquina (6,5 veces más)**. En las tres buenas, el IVA y el IIBB se comen **$2 M/mes**. Escalar a 3 máquinas **alarga** el recupero en vez de acortarlo.

## Cuántas ventas por día hacen falta (1 máquina de US$10.000, 10 % de ubicación)
| Recuperar en… | 24 meses | 18 meses | 12 meses | **8 meses (lo que promete Yellow Bear: 6–8)** |
|---|---|---|---|---|
| Ventas/día | 25 | 33 | 50 | **78** (una cada 18 minutos, las 24 horas, todos los días) |
Con un 0 % de ubicación: 19 / 24 / 34 / 52. Con una máquina de $10 M: 17 / 21 / 30 / 46.
**La promesa de 6–8 meses solo cierra con 70–80 ventas diarias, que es el techo del rango que da la propia empresa.** No es mentira, pero es el mejor caso. En España «se paga sola con 10–15 por día» porque la máquina cuesta ~6.500 € y el lugar comparte el riesgo. Acá la máquina sale más cara en dólares y el ticket es parecido, así que necesitás **~33 por día** para un recupero de 18 meses.

## Lo que gana el que vende las palas
- **[SUPUESTO]** Una combinada china con pantalla cuesta US$1.250–4.600 FOB [F] y llega **puesta en Argentina a ~US$3.000–7.000**, aplicando 1,6–2× FOB. Vendida a US$9.500–10.000, el **margen bruto por máquina vendida es de ~US$3.000–7.000** (antes de su soporte, marketing e instalación). Lo cobra **el día de la venta**, en dólares, sin riesgo de ubicación ni de demanda.
- Comparación: el margen de **una** venta equivale a **7–16 meses de la caja de un comprador en el escenario medio** (US$427/mes).
- **Ingresos recurrentes posibles** (a confirmar): Yellow Bear nació como **distribuidora de consumo masivo** y su paquete incluye «selección de productos, proveedores y reposición». Si además provee la mercadería con un margen de distribución del 10–15 % [SUPUESTO], en el escenario medio gana **$165–250 mil por mes por máquina**: el 23–35 % de lo que le queda al dueño, sin poner la máquina. A eso se suma el software (~$12–25 mil por mes [F/S]).
- **Los casos de éxito los cuenta el que vende:** el emprendedor de Balcarce que facturó $32 M en el primer mes (La Nación) también vende máquinas importadas. El testimonio de «recuperó en 3,2 meses» está en la web del vendedor (ColVending). En EE. UU., Jaime Ibanez gana más con YouTube que con sus máquinas (The Hustle).
- **El que nadie mira, el dueño del río:** la **ubicación** se lleva entre el 10 % y el 30 % de la facturación [F, rangos de EE. UU. y España] sin poner un peso. En el modelo, con el 10 %, cobra **$300 mil por mes en el escenario medio, el 43 % de lo que le queda a vos**. Y las mejores ubicaciones se las quedan los grandes: Paladini, Mandale y Grido están en aeropuertos y shoppings.

### Veredicto sobre la tesis
**Validada a medias, y se puede afinar.** Al que vende las máquinas sí le va seguro: cobra por adelantado y en dólares. Pero el comprador **no** pierde siempre. Con una ubicación cautiva (clínica, fábrica, terminal, aeropuerto) y más de 30–50 ventas por día, recupera en 12–18 meses y gana más por hora que un empleado de comercio ($22–40 mil contra $7 mil). La lectura correcta: **«en la fiebre del oro ganan seguro el que vende las palas y el dueño del río. El minero gana solo si consigue el río.»** El activo escaso no es la máquina (se volvió commodity: china a US$1.500, heladera adaptada a US$450), es **la ubicación**.

## Ángulos posibles para el reel (con su número clave)
1. **«La cuenta que no te muestran».** De **$6 M de facturación** te quedan **$1,4 M de caja** y **$940 mil de verdad**, una vez que pagás la máquina y tus 28 horas: el **16 %**. Promesa contra realidad, renglón por renglón.
2. **«Una cada 18 minutos».** Para recuperar en 8 meses, como promete el folleto, la máquina tiene que vender **78 veces por día, 24 h, los 365 días**. Con una venta cada media hora (50 por día) tardás 12 meses; con una por hora (25 por día), 2 años. Es objeción anticipada: «sí, hay máquinas que venden 80 por día, en un aeropuerto».
3. **«Las palas y el río».** El vendedor gana **~US$3–7 mil** el día que te la vende. El dueño del lugar se lleva el **10–30 %** sin arriesgar. Vos ponés **US$10.000** y las horas. Giro: «el caso de éxito de la nota también vende máquinas».
4. **«La trampa de la tercera máquina».** Con 3 máquinas medianas facturás $108 M por año y el monotributo pasa de **$108 mil a $702 mil por mes**. Ganás menos que con tres sueltas. Escalar sin estructura empeora el negocio. Es un error de criterio senior, no se trata de vender nada.
5. *(Contexto o gancho)* **«No le falta un kiosco a tu barrio, le falta plata».** Cerraron **más de 53.000 kioscos en 3 años: quedan menos de 59.000** (UKRA, nov 2026). La máquina vende los mismos alfajores al mismo cliente sin plata. Quita el costo fijo, no el problema de demanda. **No usar «16.000 en 12 meses»: es un dato de junio de 2025 que se sigue reciclando.**

## Qué conviene preguntarle a gente del rubro (los huecos de este informe)
1. **Ventas reales por día** según el tipo de ubicación (clínica, fábrica, gimnasio, facultad, estación) y **cómo caen en enero y febrero** y los fines de semana en oficinas.
2. **Cuánto cobra la ubicación de verdad** (% o canon fijo), **quién paga la luz**, cuánto dura el contrato, si hay exclusividad y cómo te pueden sacar.
3. **Mezcla de medios de pago:** qué parte es crédito al instante (7,25 % con IVA) y qué parte QR desde el saldo.
4. **Merma, robo y vandalismo** en Argentina: no encontré ni un dato local. ¿Les rompieron el vidrio, se trabó el producto, hubo reclamos de «pagué y no salió»?
5. **Fallas de las máquinas chinas:** repuestos, soporte técnico, qué pasa si el vendedor desaparece. ¿Cuánto vale de reventa una usada de 2 años?
6. **Costo de importar una por tu cuenta** puesta en Buenos Aires (despachante): derecho de importación de la 8476, flete, IVA y percepciones.
7. **Categoría de monotributo** que tienen y si ya los pasó a responsable inscripto. ¿Cuánto les pesa el IIBB?
8. **Al vendedor:** ¿cuántos de sus compradores siguen operando a los 12 meses? ¿Provee la mercadería y con qué margen? ¿La ubicación viene incluida y por escrito?
9. **Habilitación y bromatología** en CABA o la Provincia para una máquina en un espacio privado, y si piden libreta sanitaria.
10. **Horas reales por semana** que le dedican, compras en el mayorista incluidas.

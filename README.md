# SIMULADOR MÁQUINA ENIGMA — Dynamic Rotor Wiring

## Descripción

Simulación en Python de la máquina Enigma histórica (Wehrmacht, WWII) con una extensión experimental: **Dynamic Rotor Wiring** (cambio dinámico del cableado interno de los rotores).

La simulación representa fielmente el flujo electromecánico de la máquina real, pero agrega como mejora criptográfica la regeneración periódica del cableado del rotor derecho cada vez que completa una revolución completa (26 pasos).

## Estructura del Proyecto

```
CryptoRotorEnigma-1/
├── enigma/                    # Backend criptográfico
│   ├── __init__.py            # Exports del paquete
│   ├── components.py          # Rotor, DynamicRotor, Reflector, Plugboard
│   └── machine.py             # EnigmaMachine (única, unificada)
├── ui/                        # Frontend interactivo (GUI)
│   ├── __init__.py            # Exports del paquete UI
│   ├── app.py                 # Punto de entrada de la GUI
│   ├── styles.py              # Sistema de diseño (colores, fuentes)
│   ├── main_window.py         # Ventana principal y controlador
│   ├── rotor_panel.py         # Panel de rotores mecánicos
│   ├── lampboard.py           # Panel de lámparas iluminables
│   ├── keyboard.py            # Teclado interactivo circular
│   ├── trace_panel.py         # Traza eléctrica de la señal
│   └── wiring_panel.py        # Estado del Dynamic Rotor Wiring
├── main.py                    # Demostración CLI (consola)
├── keyspace_analysis.py       # Análisis de complejidad criptográfica
└── README.md                  # Este archivo
```

## Cómo Ejecutar (Web Application - Recomendado)

El proyecto cuenta con una interfaz web en 3D-realista (React + Vite + Tailwind CSS v4) conectada a un servidor local FastAPI.

### Método Rápido (Recomendado en Windows)

Ejecutá el siguiente script en la raíz del proyecto para iniciar automáticamente el backend (en el puerto 8001), el frontend y abrir el navegador:

```bash
.\start.bat
```

---

### Método Manual

Si preferís iniciar los servicios por separado:

#### Paso 1: Iniciar el Servidor Backend (FastAPI)

En una terminal:
```bash
pip install fastapi "uvicorn[standard]"
python -m uvicorn api.main:app --reload --port 8001
```
El backend estará disponible en `http://localhost:8001`.

#### Paso 2: Iniciar el Frontend (React + Vite)

En otra terminal:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web se abrirá automáticamente en tu navegador (o podés ingresar a `http://localhost:5173`).

---

### Versión CLI (Consola clásica)

```bash
python main.py
```

El sistema se configura automáticamente. Solo hay que escribir el mensaje.

**Requisitos**: Python 3.8+ · `customtkinter` y `Pillow` para la GUI

## Configuración Automática

| Parámetro | Valor |
|-----------|-------|
| Rotores | I (izq), II (med), III (der, dinámico) |
| Reflector | B (UKW-B) |
| Posición inicial | AAA |
| Ring settings | AAA |
| Plugboard | AB CD EF GH IJ |
| Dynamic Wiring | Activado (seed=42) |

## Flujo de Señal

```
Tecla → Plugboard → Rotor III → Rotor II → Rotor I → Reflector B
                                                          │
Lámpara ← Plugboard ← Rotor III ← Rotor II ← Rotor I ←──┘
```

## GUI Interactiva — Controles

| Acción | Cómo |
|--------|------|
| Cifrar letra | Click en tecla visual o tecla física del PC |
| Ver traza | Automático — se muestra al cifrar cada letra |
| Reset | Botón 🔄 RESET — restaura máquina a AAA |
| Demo automática | Botón ▶ AUTO TEST — escribe A-Z automáticamente |
| Exportar | Botón 💾 EXPORTAR — guarda resultados en TXT |

## Dynamic Rotor Wiring

Cada 26 rotaciones del rotor derecho (una vuelta completa), su cableado interno se regenera usando un generador pseudoaleatorio determinístico con seed fija.

**Cambios según longitud del mensaje:**

| Letras | Cambios |
|--------|---------|
| 1-25 | 0 |
| 26-51 | 1 |
| 52-77 | 2 |
| 78-103 | 3 |

El descifrado reproduce exactamente la misma secuencia de cambios gracias a la seed determinística.

## Componentes Históricos

### Rotores

| Rotor | Cableado | Notch |
|-------|----------|-------|
| I | `EKMFLGDQVZNTOWYHXUSPAIBRCJ` | Q |
| II | `AJDKSIRUXBLHWTMCQGZNPYFVOE` | E |
| III | `BDFHJLCPRTXVZNYEIWGAKMUSQO` | V |

### Reflector B

```
YRUHQSLDPXNGOKMIEBFZCWVJAT
```

## Licencia

Proyecto educativo — Uso académico y universitario.

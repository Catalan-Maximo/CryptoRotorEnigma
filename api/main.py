"""
╔══════════════════════════════════════════════════════════════════════╗
║           ENIGMA MACHINE — API REST (FastAPI)                       ║
║     Wrapper sobre el backend criptográfico existente                ║
╚══════════════════════════════════════════════════════════════════════╝

Expone la lógica de la máquina Enigma como endpoints REST para
que el frontend React pueda consumirla.

Ejecutar:
    uvicorn api.main:app --reload
"""

import sys
import os
from threading import Lock

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ─── Asegurar que el proyecto raíz esté en el path ─────────────────
_project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _project_root not in sys.path:
    sys.path.insert(0, _project_root)

from enigma.machine import EnigmaMachine


# ═════════════════════════════════════════════════════════════════════
#                         INICIALIZACIÓN
# ═════════════════════════════════════════════════════════════════════

app = FastAPI(
    title="Enigma Machine API",
    description="API REST para el simulador de máquina Enigma con Dynamic Rotor Wiring",
    version="1.0.0",
)

# CORS para desarrollo (el proxy de Vite es el mecanismo principal)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ═════════════════════════════════════════════════════════════════════
#                     ESTADO GLOBAL DE LA MÁQUINA
# ═════════════════════════════════════════════════════════════════════

_lock = Lock()
_machine = EnigmaMachine()
_char_index: int = 0
_input_text: str = ""
_output_text: str = ""


# ═════════════════════════════════════════════════════════════════════
#                      MODELOS DE REQUEST
# ═════════════════════════════════════════════════════════════════════

class EncryptCharRequest(BaseModel):
    char: str


class UpdatePlugboardRequest(BaseModel):
    pairs: list[list[str]]



# ═════════════════════════════════════════════════════════════════════
#                          ENDPOINTS
# ═════════════════════════════════════════════════════════════════════

@app.post("/api/encrypt-char")
def encrypt_char(req: EncryptCharRequest):
    """
    Cifra un solo carácter y retorna el resultado con traza completa.

    Request:  { "char": "H" }
    Response: { encrypted, trace, positions, wiring_change, ... }
    """
    global _char_index, _input_text, _output_text

    with _lock:
        letter = req.char.upper()

        # Validar entrada
        if not letter.isalpha() or len(letter) != 1:
            return {"error": "Carácter inválido. Debe ser una letra A-Z."}

        # Cifrar con traza usando el backend existente
        _char_index += 1
        encrypted, trace = _machine._encrypt_char_traced(letter, _char_index)
        _input_text += letter
        _output_text += encrypted

        # Formatear traza para JSON
        trace_data = {
            "char_index": trace["char_index"],
            "input_char": trace["input_char"],
            "output_char": trace["output_char"],
            "positions": trace["positions"],
            "wiring_change": trace["wiring_change"],
            "steps": [
                {"name": name, "input": inp, "output": out}
                for name, inp, out in trace["steps"]
            ],
        }

        # Info del rotor dinámico
        dynamic_rotor = _machine.rotors[2]
        wiring_info = {
            "current_wiring": dynamic_rotor.wiring,
            "step_count": dynamic_rotor.step_count,
            "num_changes": len(dynamic_rotor.wiring_history),
            "steps_in_revolution": dynamic_rotor.step_count % 26,
        }

        return {
            "encrypted": encrypted,
            "trace": trace_data,
            "positions": trace["positions"],
            "wiring_change": trace["wiring_change"],
            "input_text": _input_text,
            "output_text": _output_text,
            "char_count": _char_index,
            "wiring_info": wiring_info,
        }


@app.post("/api/reset")
def reset_machine():
    """
    Resetea la máquina a su estado inicial (AAA, seed=42, etc).

    Response: { status: "ok", positions: "AAA" }
    """
    global _char_index, _input_text, _output_text

    with _lock:
        _machine.reset()
        _char_index = 0
        _input_text = ""
        _output_text = ""

        return {
            "status": "ok",
            "positions": "AAA",
        }


@app.post("/api/update-plugboard")
def update_plugboard(req: UpdatePlugboardRequest):
    """
    Actualiza las conexiones del plugboard de la máquina Enigma.
    """
    global _machine
    with _lock:
        try:
            from enigma.components import Plugboard
            pairs_tuples = [(p[0], p[1]) for p in req.pairs if len(p) == 2]
            _machine.plugboard = Plugboard(pairs_tuples)
            
            # También resetear el estado del texto para que empiece de nuevo con los nuevos cables si el usuario desea
            # Pero normalmente no queremos forzar reset de texto. Dejemos que conserve el texto o que el front decida.
            # Retornamos el estado actual con el nuevo config
            config = _machine.get_config()
            return {
                "status": "ok",
                "config": config
            }
        except ValueError as e:
            return {"error": str(e)}



@app.get("/api/status")
def get_status():
    """
    Retorna el estado completo actual de la máquina.

    Response: { positions, config, char_count, input_text, output_text, wiring_info }
    """
    with _lock:
        positions = "".join(
            chr(r.position + ord('A')) for r in _machine.rotors
        )
        config = _machine.get_config()
        dynamic_rotor = _machine.rotors[2]

        return {
            "positions": positions,
            "config": config,
            "char_count": _char_index,
            "input_text": _input_text,
            "output_text": _output_text,
            "wiring_info": {
                "current_wiring": dynamic_rotor.wiring,
                "step_count": dynamic_rotor.step_count,
                "num_changes": len(dynamic_rotor.wiring_history),
                "steps_in_revolution": dynamic_rotor.step_count % 26,
            },
        }


@app.get("/api/wiring-history")
def get_wiring_history():
    """
    Retorna el historial de cambios del Dynamic Rotor Wiring.

    Response: { history, current_wiring, step_count, num_changes }
    """
    with _lock:
        dynamic_rotor = _machine.rotors[2]

        return {
            "history": dynamic_rotor.wiring_history,
            "current_wiring": dynamic_rotor.wiring,
            "step_count": dynamic_rotor.step_count,
            "num_changes": len(dynamic_rotor.wiring_history),
            "steps_in_revolution": dynamic_rotor.step_count % 26,
        }

"""
╔══════════════════════════════════════════════════════════════════════╗
║                    MÁQUINA ENIGMA UNIFICADA                        ║
║      Simulación histórica + Dynamic Rotor Wiring integrado         ║
╚══════════════════════════════════════════════════════════════════════╝

Este módulo implementa la máquina Enigma como una ÚNICA clase unificada.
La máquina siempre utiliza:
  - Rotores I, II, III (con III como DynamicRotor en el lado derecho)
  - Reflector B (UKW-B)
  - Dynamic Rotor Wiring activado permanentemente

El flujo de señal es históricamente correcto:

    Tecla → Plugboard → Rotor III → Rotor II → Rotor I → Reflector
         → Rotor I → Rotor II → Rotor III → Plugboard → Lámpara

Incluye double-stepping realista y soporte para traza detallada
del recorrido de cada señal a través de los componentes.
"""

from .components import (
    Rotor,
    DynamicRotor,
    Reflector,
    Plugboard,
    ALPHABET,
    ALPHABET_SIZE,
    ROTOR_WIRINGS,
    ROTOR_NOTCHES,
    REFLECTOR_WIRINGS,
)


class EnigmaMachine:
    """
    Máquina Enigma unificada con Dynamic Rotor Wiring.

    Configuración fija:
      - Rotores: I (izquierdo), II (medio), III (derecho, dinámico)
      - Reflector: B (UKW-B)
      - Dynamic Rotor Wiring: siempre activado en el rotor derecho

    Parámetros configurables (con defaults):
      - Posiciones iniciales (default: "AAA")
      - Ring settings (default: "AAA")
      - Plugboard (default: AB CD EF GH IJ)
      - Seed del generador dinámico (default: 42)

    Atributos:
        rotors (list):            [Rotor I, Rotor II, DynamicRotor III]
        reflector (Reflector):    Reflector B
        plugboard (Plugboard):    Panel de conexiones
        initial_positions (str):  Posiciones iniciales guardadas
        dynamic_seed (int):       Seed del generador dinámico
    """

    # Plugboard por defecto: AB CD EF GH IJ
    DEFAULT_PLUGBOARD = [
        ("A", "B"), ("C", "D"), ("E", "F"),
        ("G", "H"), ("I", "J"),
    ]

    def __init__(self, initial_positions="AAA", ring_settings="AAA",
                 plugboard_pairs=None, dynamic_seed=42):
        """
        Inicializa la máquina Enigma con configuración automática.

        Args:
            initial_positions (str): 3 letras para posiciones iniciales.
                                     Default: "AAA"
            ring_settings (str):     3 letras para ring settings.
                                     Default: "AAA"
            plugboard_pairs (list):  Pares de letras para plugboard.
                                     Default: AB CD EF GH IJ
            dynamic_seed (int):      Seed para el rotor dinámico.
                                     Default: 42
        """
        if plugboard_pairs is None:
            plugboard_pairs = self.DEFAULT_PLUGBOARD

        self.initial_positions = initial_positions
        self.dynamic_seed = dynamic_seed

        # ─── Crear rotores ──────────────────────────────────────────
        # Rotores I y II son clásicos; Rotor III es dinámico
        self.rotors = [
            Rotor(
                name="I",
                wiring=ROTOR_WIRINGS["I"],
                notch=ROTOR_NOTCHES["I"],
            ),
            Rotor(
                name="II",
                wiring=ROTOR_WIRINGS["II"],
                notch=ROTOR_NOTCHES["II"],
            ),
            DynamicRotor(
                name="III",
                wiring=ROTOR_WIRINGS["III"],
                notch=ROTOR_NOTCHES["III"],
                seed=dynamic_seed,
            ),
        ]

        # ─── Aplicar ring settings (Ringstellung) ──────────────────
        for i, rotor in enumerate(self.rotors):
            rotor.ring_setting = ord(ring_settings[i].upper()) - ord('A')

        # ─── Establecer posiciones iniciales (Grundstellung) ────────
        for i, rotor in enumerate(self.rotors):
            rotor.set_position(initial_positions[i])

        # ─── Crear reflector B ──────────────────────────────────────
        self.reflector = Reflector("B", REFLECTOR_WIRINGS["B"])

        # ─── Crear plugboard ────────────────────────────────────────
        self.plugboard = Plugboard(plugboard_pairs)

    # =================================================================
    #                    MECANISMO DE ROTACIÓN
    # =================================================================

    def _step_rotors(self):
        """
        Implementa el mecanismo de avance con DOUBLE-STEPPING.

        El avance ocurre ANTES de cifrar cada carácter.

        ┌─────────────────────────────────────────────────────────┐
        │  1. Si rotor MEDIO en notch → avanza IZQUIERDO + MEDIO │
        │  2. Si rotor DERECHO en notch → avanza MEDIO           │
        │  3. SIEMPRE: avanza DERECHO                            │
        └─────────────────────────────────────────────────────────┘

        Nota: El paso 1 causa el "double-step" del rotor medio.
        Si el rotor derecho lo avanzó al paso previo y ahora está
        en su notch, vuelve a avanzar junto con el izquierdo.
        """
        rotor_left = self.rotors[0]
        rotor_middle = self.rotors[1]
        rotor_right = self.rotors[2]

        # Paso 1: Double-stepping del rotor medio
        if rotor_middle.is_at_notch():
            rotor_left.step()
            rotor_middle.step()
        # Paso 2: Avance del rotor medio por el derecho
        elif rotor_right.is_at_notch():
            rotor_middle.step()

        # Paso 3: El rotor derecho SIEMPRE avanza
        # (En DynamicRotor, step() también verifica si completó una vuelta)
        rotor_right.step()

    # =================================================================
    #                       CIFRADO
    # =================================================================

    def encrypt_char(self, char):
        """
        Cifra un solo carácter a través de todo el circuito.

        Flujo: Tecla → Plugboard → R.III(→) → R.II(→) → R.I(→)
               → Reflector → R.I(←) → R.II(←) → R.III(←)
               → Plugboard → Lámpara

        Args:
            char (str): Un carácter alfabético

        Returns:
            str: El carácter cifrado (mayúscula)
        """
        self._step_rotors()

        signal = ord(char.upper()) - ord('A')

        # Plugboard entrada
        signal = self.plugboard.swap(signal)

        # Rotores forward: derecho → medio → izquierdo
        for rotor in reversed(self.rotors):
            signal = rotor.forward(signal)

        # Reflector
        signal = self.reflector.reflect(signal)

        # Rotores backward: izquierdo → medio → derecho
        for rotor in self.rotors:
            signal = rotor.backward(signal)

        # Plugboard salida
        signal = self.plugboard.swap(signal)

        return chr(signal + ord('A'))

    def _encrypt_char_traced(self, char, char_index):
        """
        Cifra un carácter y retorna la traza detallada del recorrido.

        Realiza exactamente las mismas operaciones que encrypt_char(),
        pero registra el valor de la señal en cada punto del circuito.

        Args:
            char (str):       Carácter a cifrar
            char_index (int): Índice del carácter (1-based)

        Returns:
            tuple: (carácter_cifrado, diccionario_de_traza)
        """
        # ─── Detectar cambio de wiring ──────────────────────────────
        dynamic_rotor = self.rotors[2]
        history_len_before = len(dynamic_rotor.wiring_history)

        self._step_rotors()

        # ¿Hubo cambio de wiring durante el step?
        wiring_change = None
        if len(dynamic_rotor.wiring_history) > history_len_before:
            wiring_change = dynamic_rotor.wiring_history[-1]

        # Registrar posiciones después del step
        positions = "".join(
            chr(r.position + ord('A')) for r in self.rotors
        )

        # ─── Recorrido de la señal con registro ────────────────────
        steps = []
        signal = ord(char.upper()) - ord('A')

        # Plugboard entrada
        new_signal = self.plugboard.swap(signal)
        steps.append(("Plugboard", chr(signal + 65), chr(new_signal + 65)))
        signal = new_signal

        # Rotores forward: derecho → medio → izquierdo
        rotor_names_fwd = ["Rotor Derecho", "Rotor Medio", "Rotor Izquierdo"]
        for i, rotor in enumerate(reversed(self.rotors)):
            new_signal = rotor.forward(signal)
            steps.append((
                rotor_names_fwd[i],
                chr(signal + 65),
                chr(new_signal + 65),
            ))
            signal = new_signal

        # Reflector
        new_signal = self.reflector.reflect(signal)
        steps.append(("Reflector", chr(signal + 65), chr(new_signal + 65)))
        signal = new_signal

        # Rotores backward: izquierdo → medio → derecho
        rotor_names_bwd = [
            "Rotor Izquierdo (retorno)",
            "Rotor Medio (retorno)",
            "Rotor Derecho (retorno)",
        ]
        for i, rotor in enumerate(self.rotors):
            new_signal = rotor.backward(signal)
            steps.append((
                rotor_names_bwd[i],
                chr(signal + 65),
                chr(new_signal + 65),
            ))
            signal = new_signal

        # Plugboard salida
        new_signal = self.plugboard.swap(signal)
        steps.append(("Plugboard", chr(signal + 65), chr(new_signal + 65)))
        signal = new_signal

        output_char = chr(signal + ord('A'))

        # ─── Construir traza ────────────────────────────────────────
        trace = {
            "char_index": char_index,
            "input_char": char.upper(),
            "output_char": output_char,
            "positions": positions,
            "wiring_change": wiring_change,
            "steps": steps,
        }

        return output_char, trace

    # =================================================================
    #                  PROCESAMIENTO DE MENSAJES
    # =================================================================

    def process_message(self, message, trace=False):
        """
        Procesa (cifra o descifra) un mensaje completo.

        Los caracteres alfabéticos son cifrados; todos los demás
        (espacios, números, puntuación) se mantienen sin modificar.

        La máquina es INVOLUTIVA: cifrar con la misma configuración
        un texto cifrado produce el texto original.

        Args:
            message (str):  Mensaje a procesar
            trace (bool):   Si True, retorna también las trazas de
                            cada carácter. Default: False

        Returns:
            Si trace=False: str (mensaje procesado)
            Si trace=True:  tuple (str, list[dict]) — mensaje y trazas
        """
        result = []
        traces = [] if trace else None
        char_index = 0

        for char in message:
            if char.upper() in ALPHABET:
                char_index += 1

                if trace:
                    encrypted, trace_info = self._encrypt_char_traced(
                        char, char_index
                    )
                    traces.append(trace_info)
                else:
                    encrypted = self.encrypt_char(char)

                result.append(
                    encrypted if char.isupper() else encrypted.lower()
                )
            else:
                # Carácter no alfabético → mantener sin cambios
                result.append(char)

        output = "".join(result)

        if trace:
            return output, traces
        return output

    # =================================================================
    #                    RESET Y ESTADO
    # =================================================================

    def reset(self):
        """
        Restaura la máquina a su estado inicial completo.

        Resetea posiciones de todos los rotores y el estado del
        DynamicRotor (wiring, generador, contador, historial).
        Necesario antes de descifrar un mensaje.
        """
        for i, rotor in enumerate(self.rotors):
            pos = ord(self.initial_positions[i].upper()) - ord('A')
            rotor.reset(pos)

    def get_config(self):
        """
        Retorna un diccionario con la configuración de la máquina.

        Returns:
            dict: Configuración completa
        """
        pairs_str = " ".join(
            f"{a}{b}" for a, b in self.plugboard.pairs
        ) if self.plugboard.pairs else "Sin cables"

        return {
            "rotores": "I-II-III",
            "posicion_inicial": self.initial_positions,
            "ring_settings": "".join(
                chr(r.ring_setting + ord('A')) for r in self.rotors
            ),
            "reflector": "B",
            "plugboard": pairs_str,
            "dynamic_wiring": "Activado",
            "seed": self.dynamic_seed,
        }

    def get_wiring_history(self):
        """
        Retorna el historial de cambios de wiring del rotor dinámico.

        Returns:
            list: Lista de dicts con los cambios realizados
        """
        return self.rotors[2].wiring_history

    def get_wiring_change_count(self):
        """
        Retorna la cantidad de cambios de wiring realizados.

        Returns:
            int: Número de cambios
        """
        return len(self.rotors[2].wiring_history)

    def __repr__(self):
        positions = "".join(chr(r.position + ord('A')) for r in self.rotors)
        return f"EnigmaMachine(pos={positions}, seed={self.dynamic_seed})"

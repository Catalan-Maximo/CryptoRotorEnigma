"""
╔══════════════════════════════════════════════════════════════════════╗
║                  COMPONENTES DE LA MÁQUINA ENIGMA                  ║
║          Rotor · DynamicRotor · Reflector · Plugboard              ║
╚══════════════════════════════════════════════════════════════════════╝

Este módulo implementa los componentes electromecánicos de la máquina
Enigma histórica (Wehrmacht, WWII), incluyendo la extensión experimental
DynamicRotor con cambio dinámico del cableado interno.

Cada componente modela fielmente el comportamiento eléctrico real:
  - Rotor:        Disco giratorio con cableado interno que permuta señales.
  - DynamicRotor: Rotor cuyo cableado se regenera al completar una vuelta.
  - Reflector:    Componente fijo que redirige la señal de vuelta.
  - Plugboard:    Panel de conexiones que intercambia pares de letras.

Referencias históricas:
  - Wirings tomados de la documentación desclasificada de Bletchley Park.
  - Notches corresponden a las posiciones reales de los rotores militares.
"""

import random


# =============================================================================
#                          CONSTANTES GLOBALES
# =============================================================================

ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
ALPHABET_SIZE = 26

# ─── Wirings históricos de los rotores militares ────────────────────────────
# Cada string representa la permutación: la posición i del string indica
# a qué letra se mapea la letra i-ésima del alfabeto.
# Ejemplo: Rotor I mapea A→E, B→K, C→M, D→F, ...

ROTOR_WIRINGS = {
    "I":   "EKMFLGDQVZNTOWYHXUSPAIBRCJ",   # Wehrmacht Rotor I
    "II":  "AJDKSIRUXBLHWTMCQGZNPYFVOE",   # Wehrmacht Rotor II
    "III": "BDFHJLCPRTXVZNYEIWGAKMUSQO",   # Wehrmacht Rotor III
}

# ─── Notches (muescas) de cada rotor ────────────────────────────────────────
# El notch indica la posición en la que el rotor activa el avance del
# siguiente rotor.

ROTOR_NOTCHES = {
    "I":   "Q",    # Rotor I avanza el siguiente al pasar de Q a R
    "II":  "E",    # Rotor II avanza el siguiente al pasar de E a F
    "III": "V",    # Rotor III avanza el siguiente al pasar de V a W
}

# ─── Wiring del reflector ───────────────────────────────────────────────────
# El reflector B (Umkehrwalze B) era el más utilizado. Su cableado
# garantiza que ninguna letra se cifre a sí misma.

REFLECTOR_WIRINGS = {
    "B": "YRUHQSLDPXNGOKMIEBFZCWVJAT",     # Reflector B (UKW-B)
}


# =============================================================================
#                              CLASE ROTOR
# =============================================================================

class Rotor:
    """
    Simula un rotor (Walze) de la máquina Enigma.

    Un rotor es un disco con 26 contactos eléctricos a cada lado.
    El cableado interno conecta cada contacto de entrada con uno de
    salida, creando una permutación fija de las 26 letras.

    El rotor puede girar, lo que cambia el desplazamiento efectivo
    de la permutación. El "ring setting" (Ringstellung) permite
    desplazar el anillo externo respecto al cableado interno.

    Atributos:
        name (str):          Identificador del rotor ("I", "II", "III")
        wiring (str):        Permutación de 26 letras del cableado interno
        notch (str):         Letra de la muesca de avance
        ring_setting (int):  Desplazamiento del anillo (0-25)
        position (int):      Posición actual del rotor (0-25)
        forward_map (list):  Mapa de señal directa (teclado → reflector)
        backward_map (list): Mapa de señal inversa (reflector → teclado)
    """

    def __init__(self, name, wiring, notch, ring_setting=0, position=0):
        """
        Inicializa un rotor con su configuración.

        Args:
            name (str):         Nombre identificador del rotor
            wiring (str):       String de 26 letras con la permutación
            notch (str):        Letra del notch (muesca de avance)
            ring_setting (int): Desplazamiento del anillo (0-25)
            position (int):     Posición inicial (0-25)
        """
        self.name = name
        self.wiring = wiring
        self.notch = notch
        self.ring_setting = ring_setting
        self.position = position

        # Los mapas se construyen una vez; posición y ring_setting se
        # aplican dinámicamente en forward() y backward().
        self.forward_map = []
        self.backward_map = []
        self._build_maps()

    def _build_maps(self):
        """
        Construye los mapas de señal directa e inversa a partir del wiring.

        Estos mapas representan el cableado FÍSICO del rotor, sin tener
        en cuenta la posición ni el ring setting (que se aplican en
        tiempo de ejecución).
        """
        self.forward_map = [0] * ALPHABET_SIZE
        self.backward_map = [0] * ALPHABET_SIZE

        for i in range(ALPHABET_SIZE):
            output = ord(self.wiring[i]) - ord('A')
            self.forward_map[i] = output
            self.backward_map[output] = i

    def forward(self, signal):
        """
        Procesa una señal en dirección directa (teclado → reflector).

        Args:
            signal (int): Índice de la señal de entrada (0-25)

        Returns:
            int: Índice de la señal de salida (0-25)
        """
        offset = self.position - self.ring_setting
        shifted_signal = (signal + offset) % ALPHABET_SIZE
        output = self.forward_map[shifted_signal]
        return (output - offset) % ALPHABET_SIZE

    def backward(self, signal):
        """
        Procesa una señal en dirección inversa (reflector → teclado).

        Args:
            signal (int): Índice de la señal de entrada (0-25)

        Returns:
            int: Índice de la señal de salida (0-25)
        """
        offset = self.position - self.ring_setting
        shifted_signal = (signal + offset) % ALPHABET_SIZE
        output = self.backward_map[shifted_signal]
        return (output - offset) % ALPHABET_SIZE

    def step(self):
        """
        Avanza el rotor una posición (simula la rotación mecánica).

        Returns:
            bool: True si el rotor ESTABA en su notch antes de avanzar.
        """
        at_notch = self.is_at_notch()
        self.position = (self.position + 1) % ALPHABET_SIZE
        return at_notch

    def is_at_notch(self):
        """
        Verifica si el rotor está en su posición de notch.

        Returns:
            bool: True si la posición actual coincide con el notch
        """
        notch_position = ord(self.notch) - ord('A')
        return self.position == notch_position

    def set_position(self, char):
        """
        Establece la posición del rotor a partir de una letra.

        Args:
            char (str): Letra 'A'-'Z'
        """
        self.position = ord(char.upper()) - ord('A')

    def reset(self, position=0):
        """
        Resetea el rotor a una posición dada.

        Args:
            position (int): Posición a la que resetear (0-25)
        """
        self.position = position

    def __repr__(self):
        pos_letter = chr(self.position + ord('A'))
        ring_letter = chr(self.ring_setting + ord('A'))
        return (f"Rotor(name={self.name}, pos={pos_letter}, "
                f"ring={ring_letter}, notch={self.notch})")


# =============================================================================
#                          CLASE DYNAMIC ROTOR
# =============================================================================

class DynamicRotor(Rotor):
    """
    Rotor con cableado dinámico — el wiring cambia cada vuelta completa.

    Extiende la clase Rotor añadiendo la capacidad de regenerar su
    cableado interno cada vez que completa una revolución (26 pasos).

    El cambio de wiring está vinculado al mecanismo FÍSICO de rotación:
    cada 26 pasos del rotor (una vuelta completa), se genera una nueva
    permutación usando un generador pseudoaleatorio determinístico.

    Esto garantiza que:
      - La misma seed produce la misma secuencia de wirings
      - El descifrado reproduce exactamente los mismos cambios
      - El cambio es una consecuencia natural de la rotación

    Atributos adicionales:
        seed (int):              Semilla para generación determinística
        rng (random.Random):     Generador pseudoaleatorio aislado
        step_count (int):        Número de pasos realizados
        wiring_history (list):   Historial de cambios para auditoría
        _initial_wiring (str):   Wiring original para reseteo
    """

    def __init__(self, name, wiring, notch, ring_setting=0, position=0,
                 seed=42):
        """
        Inicializa un rotor dinámico.

        Args:
            name (str):         Nombre identificador
            wiring (str):       Wiring inicial (26 letras)
            notch (str):        Letra del notch
            ring_setting (int): Desplazamiento del anillo (0-25)
            position (int):     Posición inicial (0-25)
            seed (int):         Semilla determinística (default: 42)
        """
        super().__init__(name, wiring, notch, ring_setting, position)

        self.seed = seed
        self.rng = random.Random(seed)
        self.step_count = 0
        self.wiring_history = []
        self._initial_wiring = wiring

    def step(self):
        """
        Avanza el rotor una posición y actualiza el wiring si completó
        una revolución completa (cada 26 pasos).

        El cambio de wiring es una consecuencia MECÁNICA de la rotación:
        al completar una vuelta completa, el cableado interno se regenera.

        Returns:
            bool: True si el rotor estaba en su notch antes de avanzar.
        """
        at_notch = self.is_at_notch()
        self.position = (self.position + 1) % ALPHABET_SIZE
        self.step_count += 1

        # ¿Se completó una vuelta completa? (cada 26 pasos)
        if self.step_count % 26 == 0:
            self.update_wiring()

        return at_notch

    def update_wiring(self):
        """
        Genera una nueva permutación válida del cableado interno.

        Produce una nueva permutación de las 26 letras usando el
        generador pseudoaleatorio y actualiza los mapas de señal.

        Garantías:
          - Permutación VÁLIDA (26 letras, cada una exactamente una vez)
          - DETERMINÍSTICA (misma seed → misma secuencia)
          - Mapas forward/backward actualizados automáticamente
          - Cambio registrado en el historial
        """
        old_wiring = self.wiring

        # Generar nueva permutación determinística
        alphabet_list = list(ALPHABET)
        self.rng.shuffle(alphabet_list)
        new_wiring = "".join(alphabet_list)

        # Actualizar wiring y reconstruir mapas
        self.wiring = new_wiring
        self._build_maps()

        # Registrar el cambio
        self.wiring_history.append({
            "step": self.step_count,
            "old_wiring": old_wiring,
            "new_wiring": new_wiring,
        })

    def reset(self, position=0):
        """
        Resetea el rotor dinámico a su estado inicial completo.

        Restaura: posición, wiring original, generador (re-seed),
        contador de pasos e historial de cambios.

        Args:
            position (int): Posición a la que resetear (0-25)
        """
        super().reset(position)
        self.wiring = self._initial_wiring
        self._build_maps()
        self.rng = random.Random(self.seed)
        self.step_count = 0
        self.wiring_history = []

    def __repr__(self):
        pos_letter = chr(self.position + ord('A'))
        return (f"DynamicRotor(name={self.name}, pos={pos_letter}, "
                f"seed={self.seed}, steps={self.step_count}, "
                f"changes={len(self.wiring_history)})")


# =============================================================================
#                            CLASE REFLECTOR
# =============================================================================

class Reflector:
    """
    Simula el reflector (Umkehrwalze) de la máquina Enigma.

    El reflector es un componente FIJO (no gira) que redirige la señal
    de vuelta a través de los rotores. Conecta las letras en PARES:
    si A se conecta a Y, entonces Y se conecta a A.

    Propiedades fundamentales:
      1. Ninguna letra se cifra a sí misma (propiedad involutiva)
      2. El cifrado es su propia función inversa (simetría)

    Atributos:
        name (str):         Identificador del reflector ("B")
        wiring (str):       Permutación de 26 letras
        wiring_map (list):  Mapa de reflexión {int → int}
    """

    def __init__(self, name, wiring):
        """
        Inicializa el reflector.

        Args:
            name (str):    Nombre identificador
            wiring (str):  String de 26 letras con la permutación
        """
        self.name = name
        self.wiring = wiring
        self.wiring_map = [0] * ALPHABET_SIZE
        for i in range(ALPHABET_SIZE):
            self.wiring_map[i] = ord(wiring[i]) - ord('A')

    def reflect(self, signal):
        """
        Refleja una señal eléctrica de vuelta a los rotores.

        Args:
            signal (int): Índice de la señal de entrada (0-25)

        Returns:
            int: Índice de la señal reflejada (0-25)
        """
        return self.wiring_map[signal]

    def __repr__(self):
        return f"Reflector(name={self.name})"


# =============================================================================
#                            CLASE PLUGBOARD
# =============================================================================

class Plugboard:
    """
    Simula el plugboard (Steckerbrett) de la máquina Enigma.

    El Steckerbrett es un panel frontal donde el operador conecta pares
    de letras con cables. Cada cable intercambia dos letras ANTES de que
    la señal entre a los rotores y DESPUÉS de que salga.

    Restricciones:
      - Cada letra puede estar en máximo un par
      - El intercambio es simétrico: si A↔B, entonces B↔A

    Atributos:
        pairs (list):       Lista de tuplas con los pares conectados
        wiring_map (list):  Mapa de intercambio {int → int}
    """

    def __init__(self, pairs=None):
        """
        Inicializa el plugboard con los pares de cables conectados.

        Args:
            pairs (list): Lista de tuplas de letras, e.g. [("A","B"), ("C","D")]
                          Si es None o vacío, no se hacen intercambios.

        Raises:
            ValueError: Si una letra aparece en más de un par.
        """
        self.pairs = pairs if pairs else []
        self.wiring_map = list(range(ALPHABET_SIZE))

        used_letters = set()
        for pair in self.pairs:
            letter_a, letter_b = pair[0].upper(), pair[1].upper()

            if letter_a in used_letters or letter_b in used_letters:
                raise ValueError(
                    f"Letra duplicada en plugboard: {letter_a}-{letter_b}."
                )
            used_letters.add(letter_a)
            used_letters.add(letter_b)

            idx_a = ord(letter_a) - ord('A')
            idx_b = ord(letter_b) - ord('A')
            self.wiring_map[idx_a] = idx_b
            self.wiring_map[idx_b] = idx_a

    def swap(self, signal):
        """
        Aplica el intercambio del plugboard a una señal.

        Args:
            signal (int): Índice de la señal (0-25)

        Returns:
            int: Índice de la señal intercambiada (0-25)
        """
        return self.wiring_map[signal]

    def __repr__(self):
        if not self.pairs:
            return "Plugboard(sin cables)"
        cables = " ".join(f"{a}{b}" for a, b in self.pairs)
        return f"Plugboard({cables})"

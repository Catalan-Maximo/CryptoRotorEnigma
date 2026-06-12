"""
╔══════════════════════════════════════════════════════════════════════╗
║         SIMULADOR MÁQUINA ENIGMA — Demo Universitaria              ║
║         Dynamic Rotor Wiring · Flujo Automático                    ║
╚══════════════════════════════════════════════════════════════════════╝

Modo de uso:
    python main.py

El sistema se configura automáticamente. El usuario solo escribe
el mensaje a cifrar. La simulación muestra el recorrido detallado
de cada letra a través de todos los componentes.
"""

import sys
import io

# ─── Configurar UTF-8 en Windows ───────────────────────────────────────
sys.stdout = io.TextIOWrapper(
    sys.stdout.buffer, encoding='utf-8', errors='replace'
)
sys.stdin = io.TextIOWrapper(
    sys.stdin.buffer, encoding='utf-8', errors='replace'
)

from enigma import EnigmaMachine
from enigma.components import ALPHABET, ROTOR_WIRINGS
from keyspace_analysis import print_keyspace_analysis


# =============================================================================
#                       FUNCIONES DE VISUALIZACIÓN
# =============================================================================

def print_separator(char="=", width=50):
    """Imprime una línea separadora."""
    print(char * width)


def print_banner():
    """Muestra el banner de bienvenida."""
    print()
    print_separator("=")
    print("  SIMULADOR MÁQUINA ENIGMA")
    print("  (Dynamic Rotor Wiring)")
    print_separator("=")
    print()
    print("  Configuración cargada automáticamente.")
    print()


def print_trace(trace):
    """
    Imprime la traza detallada de una letra a través de la máquina.

    Muestra el recorrido REAL de la señal eléctrica por cada componente:
    Plugboard → Rotor Derecho → Rotor Medio → Rotor Izquierdo
    → Reflector → retorno por rotores → Plugboard → salida

    Args:
        trace (dict): Diccionario con la traza generada por la máquina
    """
    print()
    print("  ---")
    print()
    print(f"  Letra #{trace['char_index']}: {trace['input_char']}")
    print(f"  Rotores: {trace['positions']}")

    # ¿Hubo cambio de wiring?
    if trace['wiring_change']:
        change = trace['wiring_change']
        print()
        print("  [CAMBIO DE WIRING]")
        print("  Rotor III actualizado")
        print()
        print("  ANTES:")
        print(f"  {change['old_wiring']}")
        print()
        print("  DESPUÉS:")
        print(f"  {change['new_wiring']}")

    # Recorrido de la señal paso a paso
    print()
    for name, inp, out in trace['steps']:
        print(f"  {name}:")
        print(f"  {inp} → {out}")
        print()

    print(f"  Resultado final: {trace['output_char']}")


def print_config(machine):
    """
    Muestra la configuración de la máquina de forma breve.

    Args:
        machine (EnigmaMachine): La máquina configurada
    """
    config = machine.get_config()
    print()
    print_separator("-")
    print("  CONFIGURACIÓN UTILIZADA")
    print_separator("-")
    print(f"  Rotores:         {config['rotores']}")
    print(f"  Posición:        {config['posicion_inicial']}")
    print(f"  Ring Settings:   {config['ring_settings']}")
    print(f"  Reflector:       {config['reflector']}")
    print(f"  Plugboard:       {config['plugboard']}")
    print(f"  Dynamic Wiring:  {config['dynamic_wiring']}")
    print(f"  Seed:            {config['seed']}")
    print()


def print_wiring_history(machine):
    """
    Muestra el historial de cambios de wiring del rotor dinámico.

    Args:
        machine (EnigmaMachine): La máquina después de cifrar
    """
    history = machine.get_wiring_history()
    num_changes = len(history)

    print()
    print_separator("-")
    print("  HISTORIAL DE CAMBIOS DE WIRING")
    print_separator("-")

    if num_changes == 0:
        print("  No hubo cambios de wiring.")
        print(f"  (El mensaje tiene menos de 26 letras)")
    else:
        print(f"  Total de cambios: {num_changes}")
        for i, change in enumerate(history):
            print()
            print(f"  Cambio #{i + 1} (paso #{change['step']}):")
            print(f"  ANTES:  {change['old_wiring']}")
            print(f"  DESPUÉS: {change['new_wiring']}")
    print()


# =============================================================================
#                          FLUJO PRINCIPAL
# =============================================================================

def main():
    """
    Punto de entrada principal.

    Flujo automático:
      1. Mostrar banner
      2. Pedir mensaje al usuario
      3. Cifrar con traza detallada de cada letra
      4. Descifrar y verificar
      5. Mostrar resultados, configuración y análisis
    """
    # ─── Banner ─────────────────────────────────────────────────────
    print_banner()

    # ─── Pedir mensaje ──────────────────────────────────────────────
    print("  Ingrese el mensaje:")
    print()

    try:
        message = input("  > ").strip()
    except (EOFError, KeyboardInterrupt):
        print("\n\n  Saliendo del simulador.")
        return

    if not message:
        print("\n  No se ingresó ningún mensaje. Saliendo.")
        return

    # Convertir a mayúsculas (la Enigma trabaja en mayúsculas)
    message_upper = message.upper()

    # ─── Crear la máquina ───────────────────────────────────────────
    machine = EnigmaMachine()

    # ─── CIFRADO con traza detallada ────────────────────────────────
    print()
    print_separator("=")
    print("  PROCESO DE CIFRADO")
    print_separator("=")

    encrypted, traces = machine.process_message(message_upper, trace=True)

    # Mostrar la traza de cada letra
    for trace in traces:
        print_trace(trace)

    # ─── Guardar datos antes del reset ──────────────────────────────
    wiring_change_count = machine.get_wiring_change_count()

    # ─── DESCIFRADO ─────────────────────────────────────────────────
    print()
    print_separator("=")
    print("  PROCESO DE DESCIFRADO")
    print_separator("=")
    print()
    print("  Reseteando máquina a configuración inicial...")

    machine.reset()
    decrypted = machine.process_message(encrypted)

    print("  Descifrado completado.")

    # ─── RESULTADOS ─────────────────────────────────────────────────
    print()
    print_separator("=")
    print("  RESULTADOS")
    print_separator("=")
    print()
    print(f"  Mensaje original:   {message_upper}")
    print(f"  Mensaje cifrado:    {encrypted}")
    print(f"  Mensaje descifrado: {decrypted}")
    print()

    # Verificación
    if message_upper == decrypted:
        print("  [OK] Verificación exitosa: el descifrado coincide.")
    else:
        print("  [ERROR] El descifrado NO coincide con el original.")

    # ─── CONFIGURACIÓN ──────────────────────────────────────────────
    print_config(machine)

    # ─── HISTORIAL DE WIRING ────────────────────────────────────────
    # Necesitamos re-cifrar para regenerar el historial (reset lo limpia)
    machine.reset()
    machine.process_message(message_upper)
    print_wiring_history(machine)

    # ─── ANÁLISIS DE COMPLEJIDAD ────────────────────────────────────
    alpha_count = sum(1 for c in message_upper if c in ALPHABET)
    print_keyspace_analysis(alpha_count, wiring_change_count)

    # ─── CIERRE ─────────────────────────────────────────────────────
    print()
    print_separator("=")
    print("  Fin de la simulación")
    print_separator("=")
    print()


if __name__ == "__main__":
    main()

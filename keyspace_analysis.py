"""
╔══════════════════════════════════════════════════════════════════════╗
║           ANÁLISIS DE COMPLEJIDAD CRIPTOGRÁFICA                    ║
║       Enigma Tradicional vs. Dynamic Rotor Wiring                  ║
╚══════════════════════════════════════════════════════════════════════╝

Este módulo calcula y compara el espacio de claves (keyspace) de la
máquina Enigma usando la longitud REAL del mensaje y la cantidad
REAL de cambios de wiring ocurridos.
"""

import sys
import io
import math

# Configurar UTF-8 en Windows si no está configurado
if hasattr(sys.stdout, 'buffer') and sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout = io.TextIOWrapper(
            sys.stdout.buffer, encoding='utf-8', errors='replace'
        )
    except (AttributeError, ValueError):
        pass


# =============================================================================
#               CÁLCULOS DEL KEYSPACE DE ENIGMA CLÁSICA
# =============================================================================

def classic_enigma_keyspace():
    """
    Calcula el espacio de claves de la Enigma militar clásica.

    Componentes:
      1. Selección de rotores: P(5,3) = 60
      2. Posiciones iniciales: 26³ = 17,576
      3. Ring settings: 26³ = 17,576
      4. Plugboard (10 cables): 26! / (6! × 10! × 2¹⁰) ≈ 150.7 billones

    Returns:
        dict: Componentes y total del keyspace
    """
    rotor_selections = math.perm(5, 3)  # 60
    initial_positions = 26 ** 3          # 17,576
    ring_settings = 26 ** 3             # 17,576
    plugboard = (
        math.factorial(26) //
        (math.factorial(6) * math.factorial(10) * (2 ** 10))
    )

    total = (rotor_selections * initial_positions *
             ring_settings * plugboard)

    return {
        "rotor_selections": rotor_selections,
        "initial_positions": initial_positions,
        "ring_settings": ring_settings,
        "plugboard": plugboard,
        "total": total,
    }


# =============================================================================
#            CÁLCULOS DEL KEYSPACE CON DYNAMIC ROTOR WIRING
# =============================================================================

def dynamic_keyspace_factor(num_changes):
    """
    Calcula el factor multiplicativo que aporta el Dynamic Rotor Wiring.

    Cada cambio de wiring equivale a seleccionar una de las 26!
    permutaciones posibles. El factor total es (26!)^num_changes.

    Args:
        num_changes (int): Cantidad REAL de cambios de wiring ocurridos

    Returns:
        dict: Información del cálculo
    """
    factorial_26 = math.factorial(26)
    log10_factor = math.log10(factorial_26) * num_changes if num_changes > 0 else 0

    return {
        "factorial_26": factorial_26,
        "num_changes": num_changes,
        "log10_factor": log10_factor,
    }


# =============================================================================
#                   IMPRESIÓN DEL ANÁLISIS COMPLETO
# =============================================================================

def print_keyspace_analysis(alpha_count, num_changes):
    """
    Muestra el análisis de complejidad criptográfica usando datos REALES.

    Usa la longitud real del mensaje y la cantidad real de cambios
    de wiring, sin inflar ni asumir valores mínimos.

    Args:
        alpha_count (int): Cantidad real de caracteres alfabéticos
        num_changes (int): Cantidad real de cambios de wiring ocurridos
    """
    print()
    print("=" * 50)
    print("  ANÁLISIS DE COMPLEJIDAD CRIPTOGRÁFICA")
    print("=" * 50)

    # ─── Datos del mensaje ──────────────────────────────────────────
    print()
    print("  Datos del mensaje:")
    print(f"    Longitud (letras):    {alpha_count}")
    print(f"    Cambios de wiring:    {num_changes}")
    print()

    # ─── Keyspace clásico ───────────────────────────────────────────
    classic = classic_enigma_keyspace()
    log10_classic = math.log10(classic["total"])

    print("-" * 50)
    print("  KEYSPACE ENIGMA CLÁSICA")
    print("-" * 50)
    print(f"  Selección de rotores:  P(5,3) = {classic['rotor_selections']}")
    print(f"  Posiciones iniciales:  26³    = {classic['initial_positions']:,}")
    print(f"  Ring settings:         26³    = {classic['ring_settings']:,}")
    print(f"  Plugboard (10 cables):         = {classic['plugboard']:,}")
    print()
    print(f"  TOTAL: {classic['total']:.4e}  (10^{log10_classic:.2f})")
    print()

    # ─── Keyspace dinámico ──────────────────────────────────────────
    if num_changes > 0:
        dynamic = dynamic_keyspace_factor(num_changes)
        log10_total = log10_classic + dynamic["log10_factor"]

        print("-" * 50)
        print("  KEYSPACE CON DYNAMIC ROTOR WIRING")
        print("-" * 50)
        print(f"  26! = {dynamic['factorial_26']:.4e}")
        print(f"  Cambios realizados: {num_changes}")
        print(f"  Factor dinámico: (26!)^{num_changes}")
        print()
        print(f"  Keyspace clásico:   10^{log10_classic:.2f}")
        print(f"  Factor dinámico:    10^{dynamic['log10_factor']:.2f}")
        print(f"  TOTAL DINÁMICO:     10^{log10_total:.2f}")
        print()

        # Comparación
        print("-" * 50)
        print("  COMPARACIÓN")
        print("-" * 50)
        print(f"  Clásico:  10^{log10_classic:.2f}")
        print(f"  Dinámico: 10^{log10_total:.2f}")
        print(f"  Incremento: 10^{dynamic['log10_factor']:.2f} veces más")
        print()
    else:
        print("-" * 50)
        print("  DYNAMIC ROTOR WIRING")
        print("-" * 50)
        print("  No hubo cambios de wiring.")
        print("  Usando keyspace clásico.")
        print(f"  TOTAL: 10^{log10_classic:.2f}")
        print()

    # ─── Análisis cualitativo ───────────────────────────────────────
    print("-" * 50)
    print("  IMPACTO CRIPTOGRÁFICO")
    print("-" * 50)
    print()
    print("  Enigma Clásica:")
    print("    - Complejidad de cifrado: O(n)")
    print("    - Keyspace fijo, independiente del mensaje")
    print("    - Vulnerable a análisis de frecuencias")
    print()
    print("  Con Dynamic Rotor Wiring:")
    print("    - Complejidad de cifrado: O(n) (sin cambio)")
    print("    - Keyspace CRECE con la longitud del mensaje")
    print("    - Cada 26 letras, el wiring cambia (26! opciones)")
    print("    - Rompe patrones estadísticos periódicamente")
    print("    - Dificulta ataques de fuerza bruta y texto conocido")
    print()

    if num_changes > 0:
        print(f"  Para este mensaje de {alpha_count} letras:")
        print(f"    - Se realizaron {num_changes} cambio(s) de wiring")
        print(f"    - El keyspace se multiplicó por (26!)^{num_changes}")
        log10_total = log10_classic + dynamic_keyspace_factor(num_changes)["log10_factor"]
        print(f"    - Total: ~10^{log10_total:.0f} configuraciones posibles")
    else:
        print(f"  Para este mensaje de {alpha_count} letras:")
        print(f"    - No hubo cambios (mensaje < 26 letras)")
        print(f"    - Total: ~10^{log10_classic:.0f} configuraciones")
    print()

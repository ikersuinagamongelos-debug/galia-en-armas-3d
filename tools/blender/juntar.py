"""Junta kit.py, las piezas y kit_abrir.py en un solo archivo para pegar en el editor de texto de Blender.
Uso: python3 tools/blender/juntar.py salida.py"""
import os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MODULOS = ['kit', 'murallas', 'murallas_galia']

def juntar():
    partes = ['# Kit modular: pega todo esto en Blender (Scripting → Nuevo) y pulsa Ejecutar.',
              'import sys, types', 'KIT_JUNTO = True', '_FUENTES = {}']
    for m in MODULOS:
        partes.append(f'_FUENTES[{m!r}] = {open(os.path.join(AQUI, m + ".py"), encoding="utf-8").read()!r}')
    partes.append('for _n, _f in _FUENTES.items():\n'
                  '    _m = types.ModuleType(_n); sys.modules[_n] = _m; exec(compile(_f, _n + ".py", "exec"), _m.__dict__)')
    partes.append(open(os.path.join(AQUI, 'kit_abrir.py'), encoding='utf-8').read())
    return '\n'.join(partes) + '\n'

if __name__ == '__main__':
    open(sys.argv[1], 'w', encoding='utf-8').write(juntar())

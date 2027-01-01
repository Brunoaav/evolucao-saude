#!/usr/bin/env python3
"""Gera os ícones PNG do app sem depender de nenhuma biblioteca externa."""

import struct
import zlib

VERDE_A = (20, 184, 166)   # #14b8a6
VERDE_B = (14, 165, 233)   # #0ea5e9
BRANCO = (255, 255, 255)
PULSO = (34, 197, 94)      # #22c55e


def misturar(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def dist_segmento(px, py, x1, y1, x2, y2):
    dx, dy = x2 - x1, y2 - y1
    comprimento2 = dx * dx + dy * dy
    if comprimento2 == 0:
        return ((px - x1) ** 2 + (py - y1) ** 2) ** 0.5
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / comprimento2))
    cx, cy = x1 + t * dx, y1 + t * dy
    return ((px - cx) ** 2 + (py - cy) ** 2) ** 0.5


def desenhar(tamanho):
    """Devolve um buffer RGBA: fundo em degradê + uma cruz (símbolo de saúde)."""
    px = [[(0, 0, 0, 0)] * tamanho for _ in range(tamanho)]

    # Fundo em degradê diagonal (sangra até a borda: seguro para ícones maskable).
    for y in range(tamanho):
        for x in range(tamanho):
            t = (x + y) / (2 * tamanho - 2)
            r, g, b = misturar(VERDE_A, VERDE_B, t)
            px[y][x] = (r, g, b, 255)

    cx = cy = tamanho / 2
    extensao = tamanho * 0.26      # metade do comprimento de cada braço da cruz
    largura = tamanho * 0.17
    raio = largura / 2

    segmentos = [
        (cx, cy - extensao, cx, cy + extensao),   # braço vertical
        (cx - extensao, cy, cx + extensao, cy),   # braço horizontal
    ]

    raio_pulso = largura * 0.62

    for y in range(tamanho):
        for x in range(tamanho):
            cobertura_cruz = 0.0
            for (x1, y1, x2, y2) in segmentos:
                d = dist_segmento(x + 0.5, y + 0.5, x1, y1, x2, y2)
                cobertura_cruz = max(cobertura_cruz, max(0.0, min(1.0, raio - d + 0.5)))

            d_centro = ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2) ** 0.5
            cobertura_pulso = max(0.0, min(1.0, raio_pulso - d_centro + 0.5))

            fundo = px[y][x]
            if cobertura_cruz > 0:
                px[y][x] = tuple(
                    round(fundo[c] + (BRANCO[c] - fundo[c]) * cobertura_cruz) for c in range(3)
                ) + (255,)
            if cobertura_pulso > 0:
                atual = px[y][x]
                px[y][x] = tuple(
                    round(atual[c] + (PULSO[c] - atual[c]) * cobertura_pulso) for c in range(3)
                ) + (255,)

    linhas = bytearray()
    for y in range(tamanho):
        linhas.append(0)                            # filtro "None" por linha
        for p in px[y]:
            linhas.extend(p)
    return bytes(linhas)


def bloco(tipo, dados):
    corpo = tipo + dados
    return struct.pack('>I', len(dados)) + corpo + struct.pack('>I', zlib.crc32(corpo))


def salvar_png(caminho, tamanho):
    ihdr = struct.pack('>IIBBBBB', tamanho, tamanho, 8, 6, 0, 0, 0)
    png = (b'\x89PNG\r\n\x1a\n'
           + bloco(b'IHDR', ihdr)
           + bloco(b'IDAT', zlib.compress(desenhar(tamanho), 9))
           + bloco(b'IEND', b''))
    with open(caminho, 'wb') as f:
        f.write(png)
    print(f'{caminho} — {len(png):,} bytes')


if __name__ == '__main__':
    salvar_png('icone-192.png', 192)
    salvar_png('icone-512.png', 512)

# fluence-retro

Vídeos curtos do **WhiteLine Fluence** (@whitelinefluence) no estilo 3D retrô PS1/N64, feitos com [Remotion](https://www.remotion.dev/) + Three.js. Sem serviço pago: carro low-poly, textos em fonte pixel, avatares e trilha 8-bit gerada em Python.

## Rodar

```bash
npm i
pip install numpy pillow
# trilha + efeitos do vídeo (gera public/<prefixo>_full.wav e _sfx.wav)
python3 scripts/make_audio_video.py . src/erros.json erros
# prévia no navegador
npx remotion studio src/index.ts
# render final (vertical 1080x1920)
npx remotion render src/index.ts CincoErros out/cinco_erros.mp4 --gl=swangle --concurrency=1
# conferir se não há quadros piscando (overlay sumindo por 1 quadro). Com --concurrency=2 isso acontece.
python3 scripts/check_flicker.py out/cinco_erros.mp4
```

## Estrutura

- `src/Fluence.tsx` — Renault Fluence GT Line low-poly (faróis, losango Renault, LEDs no para-choque, teto solar, rodas 5 raios).
- `src/Scene3D.tsx` — estrada, árvores, plataforma giratória, câmera.
- `src/ui.tsx` — camada 3D em baixa resolução, caixas de texto, ícones pixel, termômetro, avatar.
- `src/<Video>.tsx` + `src/<video>.json` — um vídeo = lista de cenas com duração, eventos e efeitos sonoros.
- `scripts/make_audio_video.py` — sintetiza música e efeitos 8-bit sincronizados com o JSON.
- `public/avatars/` — poses do avatar já pixelizadas.
- `SCENES.md` — registro dos cenários usados em cada vídeo (para não repetir).

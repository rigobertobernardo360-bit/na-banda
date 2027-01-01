# NA BANDA · Estúdio de vídeo

Estúdio autónomo para criar anúncios do jogo. **Não faz parte do jogo** e não é publicado com ele.

Para pedir um vídeo novo ao Claude: *"Usa a skill na-banda-video-producer e faz um vídeo sobre …"*.

- `.claude/skills/` – skill própria **Na Banda Video Producer** e skill oficial do Remotion
- `references/` – vozes aprovadas e estilos de referência (`references/videos` fica fora do GitHub)
- `assets/` – fontes, imagens e elementos reutilizáveis
- `tools/` – filmar o jogo, voz, música, 3D, mistura, controlo de qualidade
- `projects/` – um projecto editável por vídeo
- `exports/` – vídeos prontos a publicar
- `licenses/` – origem e licença de cada elemento

Instalação: `bash tools/instala.sh`. Ver o projecto no editor: `cd projects/001-a-chamada && npm i && npm run studio`.

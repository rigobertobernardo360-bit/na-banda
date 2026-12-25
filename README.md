# Na Banda

Jogo de vida e cidade passado em Luanda: arranje emprego, conduza, vá à escola, invista, emigre e defenda o seu bairro.

Abra `index.html` num servidor web, ou publique esta pasta com o GitHub Pages. Não precisa de instalar nada.

- `index.html`: o jogo inteiro
- `three.min.js`: motor 3D (three.js r128, licença MIT)
- `gente/`: pessoas 3D da biblioteca Microsoft Rocketbox (licença MIT, em `gente/LICENCA-Rocketbox.md`), reduzidas para telemóvel
- `icone.png` e `manifest.webmanifest`: ícone para o ecrã do telemóvel

- `netlify/functions/banda.mjs`: servidor que mostra quem está online e leva as conversas e chamadas (Netlify Functions e Blobs)

O progresso fica guardado no aparelho de cada jogador. As conversas entre pessoas só funcionam com o jogo publicado no Netlify. O servidor guarda o nome no jogo, o bairro, o aspecto, os pontos da semana e as datas de visita; as mensagens privadas ficam poucos minutos. Quem apagar o perfil no jogo apaga também estes dados.

As empresas e os empregos do jogo são inventados.

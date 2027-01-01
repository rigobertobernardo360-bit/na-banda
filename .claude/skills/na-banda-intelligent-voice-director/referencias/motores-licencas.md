# Motores: o que foi comparado (1 de Janeiro de 2027)

## Escolhido
| Peça | Projecto | Licença | Porquê |
|---|---|---|---|
| Director | Claude, com o método em `direcao.md` | — | percebe a história, o subtexto e a personagem |
| Actor | [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Apache-2.0, uso comercial livre | inventa vozes por descrição, mantém a mesma voz e muda a interpretação frase a frase; 48 kHz; corre sem GPU |
| Ouvido | [Whisper large-v3](https://huggingface.co/Systran/faster-whisper-large-v3) | MIT | só confere; não entra no jogo |

O cartão do VoxCPM2 proíbe imitar pessoas, fraude e desinformação, e recomenda identificar o áudio como feito por IA.

## Testado lado a lado, com as mesmas frases
| Motor | Percebe-se | Sotaque medido nos fonemas | Mesma voz em todas as falas com emoção dirigida |
|---|---|---|---|
| VoxCPM2 | 93–100% | `eʃta ʃkuɾ`, `ʁeʃpiɾɐ meʒmɐ`: s chiado, vogais fechadas | sim |
| Qwen3-TTS VoiceDesign 1.7B (Apache-2.0) | 100% | `staiskuru`, `xespira mezmo`: abrasileirado | não: desenha uma voz nova de cada vez |

## Vistos e não escolhidos
- **Fish Drama 3 / S2 Pro**: forte em drama, mas licença própria com limite de receita; 35B parâmetros.
- **Higgs TTS 3**: uso num produto exige licença paga. **XTTS-v2, Phonon, VoXtream3**: não comerciais.
- **Scenema Audio**: muito expressivo, exige GPU NVIDIA de 16 GB.
- **ZONOS3-Mini** (Apache-2.0), **Chatterbox** (MIT), **MOSS-TTS 1.5** (Apache-2.0): livres, não testados aqui; alternativas a experimentar.
- **audiobook-creator** (GPL-3.0), **Castwright** (proíbe concorrer), **VibeVoice Studio** (Apache-2.0): programas que já juntam LLM e voz; serviram de inspiração, sem código copiado.
- Arquitectura semelhante na investigação: *From Script to Drama* (arXiv 2609.33362), *Harness TTS* (arXiv 2607.17900).

## Sotaque angolano
Não se encontrou nenhum modelo de voz pt-AO livre. Há gravações de Angola no corpus *Português Falado*, mas são pessoas reais sem autorização para clonagem: não usar. O caminho para um sotaque genuíno é um actor angolano autorizar 1 a 3 minutos de gravação e pô-los em `vozes/`.

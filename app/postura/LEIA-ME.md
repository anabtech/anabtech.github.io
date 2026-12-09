# Avaliação postural

Leitura automática das fotos de postura no app do treinador. Roda no próprio navegador: as fotos não saem do aparelho para isso.

- `postura.js`: acha os pontos do corpo e calcula as medidas (inclinação da cabeça, altura dos ombros e do quadril, tronco em relação aos pés, joelhos; de lado, cabeça, ombro, quadril e joelho em relação à linha de prumo).
- `movenet-thunder.json` e `.bin`: modelo MoveNet SinglePose Thunder v4, do Google (TensorFlow Hub), convertido para TensorFlow.js por Vladimir Mandic (pacote npm `@vladmandic/human-models`). Licença Apache 2.0.
- `tf.min.js`: TensorFlow.js 4.22.0, do Google. Licença Apache 2.0.

Limiares (leve / acentuado) foram calibrados para ficar acima do ruído da leitura num corpo 3D em postura neutra. Curvaturas da coluna e pés não são medidos pelos pontos: o treinador avalia pela grade.

# Análise de execução por vídeo

- `familias.js`: agrupa os exercícios em famílias de movimento e traz a orientação de filmagem de cada uma (usado pelo app do aluno e pelo do treinador).
- `execucao.js`: lê o vídeo quadro a quadro (10 por segundo), conta as repetições e calcula as medidas de cada família. Os ângulos das articulações vêm dos pontos em 3D do modelo.
- `blazepose-heavy.json` e `.bin`: modelo BlazePose GHUM Heavy, do Google (MediaPipe), 33 pontos do corpo, convertido para TensorFlow.js por Vladimir Mandic (`@vladmandic/human-models`). Licença Apache 2.0.

Os limites dos achados ainda precisam ser calibrados com vídeos reais de alunos.

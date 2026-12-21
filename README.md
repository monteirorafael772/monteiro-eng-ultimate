# Monteiro Eng Ultimate — Build 1.0.0

Painel PWA em português para apoiar sessões de F1 26, com módulo de acerto, estratégia, registro de voltas, gráficos e uma ponte Android experimental para receber telemetria UDP.

## O que está implementado no painel

- Perfil por equipe, pista, dificuldade, distância, clima, prioridade e controle de tração.
- Assistente de acerto por sintoma/objetivo, com diagnóstico e plano de teste.
- Registro local de voltas, velocidade máxima, desgaste informado, combustível e observações.
- Gráfico de evolução dos tempos registrados e exportação CSV.
- Plano-base de stints e gráfico de distribuição.
- Indicadores ao vivo de velocidade, acelerador, freio, marcha e RPM quando a ponte fornece esses dados.
- Síntese de voz pt-BR acionada pelo usuário e alertas periódicos simples quando há telemetria.
- PWA com manifesto e cache offline.

## Limites importantes

A ponte Android incluída é código-fonte experimental, não um APK pronto. Ela recebe apenas pacotes **Car Telemetry (ID 6), formato 2026**, e encaminha velocidade, acelerador, direção, freio, marcha e RPM para o painel. Não interpreta ainda posição no grid, carros à frente/atrás, diferenças de tempo, pneus, combustível, ERS, danos ou eventos. Não há garantia de compatibilidade com alterações futuras do protocolo; valide com uma sessão real e a versão/formato configurados no jogo.

O painel não inventa dados: quando a ponte não envia um campo, ele permanece indisponível. Recomendações de acerto e estratégia são heurísticas e precisam ser validadas na pista.

## Executar o PWA

1. Publique o conteúdo desta pasta em um host HTTPS (por exemplo, GitHub Pages).
2. Abra a URL HTTPS no Chrome do Android.
3. Use o menu do Chrome → **Instalar app** ou **Adicionar à tela inicial**.
4. Para uso offline, abra o app uma vez enquanto estiver conectado.

Abrir `index.html` diretamente pelo gerenciador de arquivos não habilita instalação PWA completa nem service worker.

## Ponte Android (código-fonte)

A pasta `android-bridge/` contém um projeto Android Studio que empacota o painel no WebView e inicia:

- receptor UDP na porta `20777`;
- WebSocket local em `ws://127.0.0.1:8765`;
- decodificador inicial do pacote 2026 ID 6.

Para gerar um APK, abra `android-bridge/` no Android Studio, aguarde a sincronização do Gradle e gere um APK de depuração. Este repositório ainda não inclui APK compilado/assinado.

### Configuração no jogo

No F1 26, abra as configurações de telemetria UDP e habilite a saída. Configure a porta `20777` e o formato `2026`. Na consola, o modo de broadcast costuma ser a opção indicada para dispositivos na mesma rede; se o jogo permitir destino direto, use o endereço IP local do Android. O Xbox e o telefone precisam estar na mesma rede Wi-Fi. Os nomes exatos das opções podem variar por versão/idioma do jogo.

1. Abra o Monteiro Eng Bridge no Android e mantenha o app em primeiro plano.
2. Configure o UDP no jogo e inicie uma sessão.
3. Na aba Telemetria, o painel integrado usa `127.0.0.1:8765`; toque em **Conectar telemetria**.
4. Confira se os indicadores de velocidade, acelerador, freio, marcha e RPM começam a atualizar.

Se não conectar, confira primeiro se o Android e Xbox estão na mesma rede, se a porta é 20777 e se o formato é 2026. Alguns roteadores isolam dispositivos Wi-Fi; nesse caso, a ponte não recebe os pacotes.

## Estrutura

- `index.html`, `styles.css`, `app.js`: PWA.
- `manifest.webmanifest`, `sw.js`: instalação e cache.
- `assets/`: ícone.
- `android-bridge/`: projeto Android experimental (Kotlin/WebView/UDP/WebSocket).

## Referência do protocolo

A implementação inicial segue o cabeçalho de 29 bytes e o pacote Car Telemetry ID 6 do formato 2026. Consulte a especificação oficial EA antes de atualizar o parser: https://forums.ea.com/blog/f1-games-game-info-hub-en/ea-sports%E2%84%A2-f1%C2%AE25-2026-season-pack-udp-specification/12187347

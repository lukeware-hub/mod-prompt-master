# mod-prompt-master

[English](README.md) | Português

Um mod do Claude Code que reescreve cada prompt que você envia num prompt mais claro, mais específico e mais
completo, usando o modelo Haiku 5.5 com esforço baixo, antes de o assistente ler.

Ele coloca a sua própria interface dentro do Claude: um **botão `✦ Prompt Master`** no rodapé do prompt (terminal) ou
no rodapé do prompt, ao lado do seletor de modelo (terminal e Claude Desktop), que liga e desliga a reescrita, e uma linha de estado
enquanto ele trabalha.

## Sumário

- [Como funciona](#como-funciona)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Como usar](#como-usar)
- [O que ele faz com o prompt](#o-que-ele-faz-com-o-prompt)
- [Onde fica o botão](#onde-fica-o-botão)
- [Atualizar e desinstalar](#atualizar-e-desinstalar)
- [Nome antigo: prompt-master](#nome-antigo-prompt-master)
- [Limites](#limites)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Desenvolver e testar](#desenvolver-e-testar)
- [Licença](#licença)

## Como funciona

1. Você envia um prompt. Com a reescrita ligada, a linha de estado mostra `✦ Prompt Master: rewriting…`.
2. O mod pede ao modelo Haiku 5.5 (esforço baixo), pela API de modelo do próprio Claude Code, que reescreva o prompt num
   modelo fixo:
   - `Context:` um resumo curto do rascunho.
   - `Goal:` o prompt melhorado e corrigido. Ele sempre diz o que você quer que o assistente faça; a pergunta em si
     nunca é impressa e o Goal nunca é uma pergunta. Uma pergunta como "o que exatamente é o campo `line`?" vira
     "Explain what exactly the `line` field is".
   - `Observation:` uma frase fixa pedindo que o assistente leia primeiro o código e o contexto e depois faça
     qualquer pergunta necessária como múltipla escolha, com uma opção recomendada e o motivo, em palavras simples.
3. O assistente lê o prompt reescrito. Se a reescrita falha ou demora demais, o seu prompt original é enviado como
   foi digitado.

O texto é escrito no idioma definido em `/config` (por exemplo `pt-BR`), com acentos corretos, ou no idioma do seu
rascunho quando nenhum está definido. Ele mantém a sua intenção e nunca inventa fatos, arquivos ou requisitos. As
linhas `Context:` e `Goal:` nunca ficam de fora: quando uma resposta vem sem elas, ou só com a ortografia corrigida,
o mod as acrescenta por código (o seu texto vira o Goal).

## Requisitos

- Claude Code instalado. Nenhuma outra ferramenta é necessária.
- No Claude Desktop, use a aba **Code**. **Chat** e **Cowork** não rodam plugins do Claude Code.

## Instalação

**Opção A: dentro do Claude Code** (digite na caixa de mensagem):

```
/plugin marketplace add lukeware-hub/mod-prompt-master
/plugin install mod-prompt-master@mod-prompt-master
```

**Opção B: pelo terminal:**

Instale **por projeto, nunca global**: rode o comando dentro da pasta do projeto com `--scope local` (ou `--scope project` para compartilhar no repositório). Nunca use `--scope user`. Mesmo instalado, o mod fica desligado: digite `/prompt-master` na sessão para ligar, e de novo para desligar. Ele nunca roda em outras sessões nem em outros projetos.

```
claude plugin marketplace add lukeware-hub/mod-prompt-master
claude plugin install mod-prompt-master@mod-prompt-master --scope local
```

**Opção C: peça ao Claude.** Diga: "instala o plugin mod-prompt-master do marketplace
lukeware-hub/mod-prompt-master". O Claude roda os comandos da opção B.

No Claude Desktop também dá para abrir a aba **Code**, clicar em **+** ao lado da caixa do prompt, depois **Plugins**,
**Add marketplace**, digitar `lukeware-hub/mod-prompt-master` e clicar em **Add plugin**.

Depois **abra uma sessão nova** (reinicie o app no Desktop) para o mod carregar. Para conferir, rode
`claude plugin list`: deve aparecer `mod-prompt-master@mod-prompt-master`, ativo. O botão `✦ Prompt Master` aparece.

## Como usar

| você faz | o que acontece |
|----------|----------------|
| Clica em `✦ Prompt Master` | a reescrita liga ou desliga só nesta sessão; toda sessão nova, inclusive a primeira, começa desligada |
| `/prompt-master` | o mesmo liga e desliga do botão |
| Começa um prompt com `raw:` | ele é enviado como foi digitado, sem o prefixo e sem chamar o modelo, mesmo com a reescrita ligada |
| Envia um prompt com a reescrita ligada | a linha de estado mostra `✦ Prompt Master: rewriting…` e o assistente recebe a versão com Context, Goal e Observation |
| Envia uma reescrita que precisa de uma segunda olhada | a linha de estado mostra `✦ Prompt Master: checking…` |
| Envia um prompt e a reescrita é descartada | um aviso diz o motivo; uma chamada rápida corrige só a ortografia e `✦ Prompt Master: fixing spelling…` aparece enquanto ela roda |
| Envia uma resposta curta como "sim" ou "continue" | ela é lida junto com o fim da última resposta do assistente, para o Goal ficar claro |

## O que ele faz com o prompt

- Todo prompt é reescrito, curto ou longo; só prompts vazios e os comandos embutidos do Claude Code ficam como foram
  digitados. Depois de um comando de skill ou de plugin, como `/impeccable`, só o texto é reescrito; as linhas do
  comando ficam como digitadas.
- Ortografia, acentos, gramática e pontuação são sempre corrigidos. Código, caminhos, nomes, comandos e texto
  entre aspas ficam como digitados. Toda frase começa com letra maiúscula, exceto a que começa com código, caminho,
  comando ou nome.
- As correções nunca mudam o sentido: o modelo primeiro identifica o que cada frase diz (quem faz o quê, negação,
  condição, tempo verbal, quantidade), depois corrige só a escrita e desfaz qualquer mudança que alteraria o sentido.
  Um rascunho confuso, como um ditado ou digitado rápido, é lido pela frase que você provavelmente quis dizer e
  escrito de forma simples, sem acrescentar objetivos que você não pediu. Um rascunho de uma ou duas frases recebe um
  Goal de uma ou duas frases. Quando o sentido não pode ser definido com segurança, as suas palavras são mantidas e
  só a escrita é corrigida.
- Uma ordem continua ordem (`agora teste ligado` nunca vira "o teste está ligado"), e uma afirmação continua afirmação.
- Uma pergunta vira a ação que a responde (`como funciona o login?` vira `Explicar como funciona o login.`), e um
  pedido educado vira a própria ação (`vc pode rodar os testes?` vira `Rodar os testes.`). Uma pergunta real sobre o
  que é possível (`consegue ler PDF?`) vira `Explicar se consegue ler PDF.`
- Um rascunho que só relata uma falha mantém o relato e ganha uma frase, `Investigar a causa.`: a única ação que o
  mod acrescenta. Um rascunho que já pede algo, uma pergunta ou uma afirmação que não relata falha não ganham nada.
- Uma pergunta de status (`funcionou?`) vira "verificar se…", e só nomeia o assunto da última resposta quando ela o
  tem; nunca adivinha um último pedido.
- Um pedido de código (um verbo como corrige, cria, refatora, muda, adiciona, revisa, fix, add, refactor, review)
  também ganha as diretrizes de código do Karpathy numa frase, depois da Observação: "Antes de codar, diga suas
  suposições; faça o mínimo, mexa só no necessário e defina como verificar o resultado." Perguntas, explicações,
  relatos de problema, "roda os testes" e respostas curtas não ganham. A detecção é feita no código, sem chamada a
  mais.
- Um rascunho que pede duas ou mais ações separadas recebe essas ações como passos numerados, na sua ordem, sem
  acrescentar, juntar nem reordenar nenhuma. O material colado (logs, stack traces, código, saída de comandos) é
  copiado sem mudanças num bloco de código depois do pedido, e as linhas dentro dele nunca viram rótulos.
- Nomes de código ganham crases mesmo quando você os digita sem (`withClosing`, `register.tsx`, `CORRECTOR`);
  palavras comuns de programação (commit, branch, build, deploy, merge, push, bug, test) e texto entre aspas ficam
  como digitados.
- Palavras de programação escritas em inglês (commit, branch, deploy, bug e assim por diante) só têm a ortografia
  corrigida, nunca são traduzidas. Palavras técnicas de software são mantidas quando cabem na frase ou na última
  resposta; uma que parece erro de digitação ou de ditado de uma palavra comum (`jar pode fazer` no lugar de `Já pode
  fazer`) é lida pelo contexto e corrigida.
- As três linhas ficam separadas por uma linha em branco, e os rótulos seguem o idioma do `/config`: em português
  `Contexto` / `Objetivo` / `Observação`, e também espanhol, francês, alemão e italiano; outro idioma, ou nenhum,
  mantém `Context` / `Goal` / `Observation`. A frase da Observação é sempre a mesma ("Na dúvida, leia o código; se
  continuar, pergunte em múltipla escolha com a opção recomendada e o motivo."); em outro idioma o modelo a escreve
  com o mesmo sentido. O Objetivo sempre começa com o seu próprio verbo no infinitivo, para completar "O objetivo agora é…" (`roda`
  vira `Rodar`, `não mexe` vira `Não mexer`); respostas curtas ficam como digitadas.
- Objetivo claro: palavras vagas (`isso`, `ele`, `continua`, `opção 2`) viram o assunto a que se referem na última
  resposta, sem acrescentar tarefas. Um sim a algo que o assistente perguntou se podia fazer nomeia o que foi
  autorizado (`sim, publica` vira `Sim, autorizado: publicar o plugin como v0.12.0.`); um ok a uma instrução fica `Ok.`.
- Quando o idioma em `/config` é português (`pt`, `pt-BR`, `Portuguese`, `português`, `Brazilian Portuguese`), o mod
  sempre escreve ele mesmo a linha da Observation, inclusive na correção só de ortografia. Outros idiomas dependem do
  modelo.
- Para entender respostas curtas, ele lê até 2000 tokens do fim da última resposta do assistente e usa só para
  deixar as suas palavras claras, nunca para acrescentar pedidos. Se o Goal de uma reescrita (de cerca de dez
  palavras ou mais) repete três ou mais trechos de três palavras dessa resposta que você não digitou, ela é
  descartada e o seu prompt vai como digitado, com um aviso.
- Quando uma reescrita é descartada (repetiu a conversa, veio cortada ou a API recusou), uma segunda chamada rápida
  corrige só a escrita e isso é enviado, com um aviso. Uma resposta curta a uma pergunta do assistente recebe o
  Context "The user answers the assistant's question", no seu idioma. Se isso também falha, ou a reescrita estourou o
  tempo, o prompt vai como digitado.
- Última checagem: quando a reescrita de um rascunho curto perdeu uma palavra ou ganhou demais, ou mudou uma palavra
  de código (entre crases, `arquivo.ts`, camelCase), ela é lida mais uma vez contra o rascunho e corrigida, com o
  mesmo modelo. A maioria dos prompts custa uma chamada só; se a checagem falha, só a escrita é corrigida.
- O limite de tokens e o tempo da reescrita crescem com o tamanho do prompt, então um texto longo colado é reescrito
  inteiro. Se mesmo assim a reescrita vier cortada, o prompt vai como digitado, com um aviso.
- Ele também reescreve o que você fala para o luke-voice (o assistente de voz), inclusive no terminal, com a
  reescrita ligada: as tarefas que ele inicia como subagentes, as notas que ele acrescenta ao turno em andamento do
  Claude e os prompts que ele envia. O luke-voice marca onde as suas palavras faladas começam e terminam
  (`<user-speech>` e `</user-speech>`), e só essas palavras são reescritas. As marcas são sempre tiradas antes de o
  Claude ler o prompt: com a reescrita desligada ou falha, as suas palavras vão como faladas. Prompts, subagentes e
  notas de qualquer outro plugin vão como estão.
- Funciona igual no terminal e no Claude Desktop: um prompt enviado pelo app é tratado como seu, enquanto prompts
  agendados, de segundo plano e de outra sessão, e execuções de `claude -p`, ficam como digitados.

## Onde fica o botão

- **Terminal:** o botão `✦ Prompt Master` fica no rodapé do prompt, à direita, ao lado do modelo.
- **Claude Code Desktop:** o mesmo botão, no rodapé ao lado do seletor de modelo (por exemplo `Opus 5.5 Baixo`).
  O balão da mensagem mostra o prompt reescrito, o texto que o Claude recebeu.

## Atualizar e desinstalar

Atualizar (depois abra uma sessão nova):

```
claude plugin marketplace update mod-prompt-master
claude plugin update mod-prompt-master@mod-prompt-master
```

Desinstalar:

```
claude plugin uninstall mod-prompt-master@mod-prompt-master
claude plugin marketplace remove mod-prompt-master
```

As [notas de release](https://github.com/lukeware-hub/mod-prompt-master/releases) dizem o que mudou em cada versão.

## Nome antigo: prompt-master

Até a versão 0.9.32 este plugin se chamava `prompt-master`. Se você instalou com esse nome, tire a instalação antiga
e instale de novo com os comandos acima:

```
claude plugin uninstall prompt-master@prompt-master
claude plugin marketplace remove prompt-master
```

O mod é o mesmo; só o nome do plugin mudou. O comando continua `/prompt-master`.

## Limites

- Um prompt sempre é enviado: se a reescrita falha, estoura o tempo ou é descartada, ele vai como digitado (ou só com
  a escrita corrigida).
- Não roda nas telas Chat e Cowork do Claude Desktop.
- A reescrita soma uma chamada ao modelo por prompt (duas quando a última checagem roda).

## Privacidade e segurança

Cada prompt que você envia, e até 2000 tokens do fim da última resposta do assistente, vai ao modelo Haiku 5.5 (esforço
baixo), pela API de modelo do próprio Claude Code, para ser reescrito. Nada é enviado a nenhum outro serviço. Desligue
a reescrita pelo botão ou por `/prompt-master` para parar.

## Desenvolver e testar

```
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

Os testes estão em `hooks/register.test.tsx`. O `scripts/publish-org.sh` prepara a pasta que é enviada à biblioteca
da organização no claude.ai (`prepare` e `clean`); veja os comentários no topo dele.

## Licença

[MIT](LICENSE)

# mod-prompt-master

English | [Português](README.pt-BR.md)

A Claude Code mod that rewrites each prompt you send into a clearer, more specific and more complete one, using the
Haiku 5.5 model at low effort, before the assistant reads it.

It adds its own interface inside Claude: a **`✦ Prompt Master` button** in the prompt footer, beside the model picker (terminal and Claude
Desktop), that turns rewriting on or off, and a status line while it works.

## Contents

- [How it works](#how-it-works)
- [Requirements](#requirements)
- [Install](#install)
- [Use it](#use-it)
- [What it does to a prompt](#what-it-does-to-a-prompt)
- [Where the button is](#where-the-button-is)
- [Update and uninstall](#update-and-uninstall)
- [Renamed from prompt-master](#renamed-from-prompt-master)
- [Limits](#limits)
- [Privacy and safety](#privacy-and-safety)
- [Develop and test](#develop-and-test)
- [License](#license)

## How it works

1. You send a prompt. While rewriting is on, the status line shows `✦ Prompt Master: rewriting…`.
2. The mod asks the Haiku 5.5 model (low effort), through Claude Code's own model API, to rewrite the prompt into one
   fixed template:
   - `Context:` a short summary of the draft.
   - `Goal:` the improved, corrected prompt. It always says what you want the assistant to do; the question itself
     is never printed and Goal is never a question. A question like "what exactly is the `line` field?" becomes
     "Explain what exactly the `line` field is".
   - `Observation:` a fixed sentence asking the assistant to read the code and context first and then ask any needed
     question as multiple choice, with one recommended option and the reason, in simple words.
3. The assistant reads the rewritten prompt. If the rewrite fails or takes too long, your original prompt is sent as
   typed.

The text is written in the Language set in `/config` (for example `pt-BR`), with correct accents, or in your draft's
language when none is set. It keeps your intent and never invents facts, files or requirements. The `Context:` and
`Goal:` lines are never left out: when a reply comes without them, or only your spelling was fixed, the mod adds
them itself in code (your text becomes the Goal).

## Requirements

- Claude Code installed. No other tool is needed.
- On Claude Desktop, use the **Code** tab. **Chat** and **Cowork** do not run Claude Code plugins.

## Install

**Option A: inside Claude Code** (type these in the chat box):

```
/plugin marketplace add lukeware-hub/mod-prompt-master
/plugin install mod-prompt-master@mod-prompt-master
```

**Option B: from a terminal:**

Install it **per project, never globally**: run the command inside the project folder with `--scope local` (or `--scope project` to share it in the repo). Never use `--scope user`. Even installed, the mod stays off: type `/prompt-master` in a session to turn it on, and again to turn it off. It never runs in other sessions or projects.

```
claude plugin marketplace add lukeware-hub/mod-prompt-master
claude plugin install mod-prompt-master@mod-prompt-master --scope local
```

**Option C: ask Claude.** Say: "install the mod-prompt-master plugin from the lukeware-hub/mod-prompt-master
marketplace". Claude runs the commands of option B.

In Claude Desktop you can also open the **Code** tab, click **+** next to the prompt box, then **Plugins**, **Add
marketplace**, type `lukeware-hub/mod-prompt-master`, then **Add plugin**.

Then **start a new session** (restart the app on Desktop) so the mod is loaded. Check it with `claude plugin list`:
you should see `mod-prompt-master@mod-prompt-master`, status enabled. The `✦ Prompt Master` button appears.

## Use it

| you do | what happens |
|--------|--------------|
| Click `✦ Prompt Master` | rewriting turns on or off for this session; every new session, the first one included, starts off |
| `/prompt-master` | the same toggle as the button |
| Start a prompt with `raw:` | it is sent as typed, without the prefix, with no model call, even while rewriting is on |
| Send a prompt with rewriting on | the status line shows `✦ Prompt Master: rewriting…`, then the assistant gets the Context, Goal and Observation version |
| Send a rewrite that needs a second look | the status line shows `✦ Prompt Master: checking…` |
| Send a prompt and the rewrite is dropped | a toast says why; a quick call fixes only the spelling and `✦ Prompt Master: fixing spelling…` shows while it runs |
| Send a short reply such as "yes" or "continue" | it is read together with the end of the assistant's last reply, so the Goal is clear |

## What it does to a prompt

- Every prompt is rewritten, short or long; only empty prompts and the commands built into Claude Code are left as
  typed. After a skill or plugin command, such as `/impeccable`, only the text is rewritten; the command lines stay
  as typed.
- Spelling, accents, grammar and punctuation are always fixed. Code, paths, names, commands and quoted text stay as
  typed. Every sentence starts with a capital letter, except one that starts with code, a path, a command or a name.
- Fixes never change meaning: the model first identifies what each sentence says (who does what, negation,
  condition, tense, quantity), then fixes only the writing, and undoes any change that would alter that meaning. A
  garbled draft, such as one dictated or typed fast, is read for the sentence you most likely meant and written
  plainly, without adding goals you did not ask for. A draft of one or two sentences gets a Goal of one or two
  sentences. When the meaning cannot be worked out safely, your own words are kept with only the writing fixed.
- An order stays an order (`agora teste ligado` never becomes "the test is on"), and a statement stays a statement.
- A question becomes the action that answers it (`como funciona o login?` becomes `Explicar como funciona o login.`),
  and a polite request becomes the action itself (`vc pode rodar os testes?` becomes `Rodar os testes.`). A real
  question about what is possible (`consegue ler PDF?`) becomes `Explicar se consegue ler PDF.`
- A draft that only reports a failure keeps the report and gains one sentence, `Investigar a causa.`: the only
  action ever added. A draft that already asks for something, a question, or a statement that reports no failure
  gains nothing.
- A status question (`funcionou?`) becomes "check whether…", naming its subject from the last reply only when the
  reply holds it; it never guesses a last request.
- A code request (a verb such as fix, add, refactor, review, corrige, cria, refatora, muda, revisa) also gets
  Karpathy's coding guidelines in one sentence after the Observation, in Portuguese: "Antes de codar, diga suas
  suposições; faça o mínimo, mexa só no necessário e defina como verificar o resultado." Questions, explanations,
  problem reports, "roda os testes" and short answers do not. Detected in code, so it costs no extra call.
- A draft that asks for two or more separate actions gets them as numbered steps, in your order, never adding,
  merging or reordering any. Pasted material (logs, stack traces, code, command output) is copied verbatim into a
  fenced code block after the request, and lines inside it are never relabeled.
- Code names get backticks even when you typed them bare (`withClosing`, `register.tsx`, `CORRECTOR`); plain
  programming words (commit, branch, build, deploy, merge, push, bug, test) and quoted text stay as typed.
- Programming words written in English (commit, branch, deploy, bug and so on) are only spell-fixed, never
  translated. Technical software words are kept when they fit the sentence or the last reply; one that looks like a
  typing or dictation mistake of a common word (`jar pode fazer` for `Já pode fazer`) is read from the context and
  fixed.
- The three lines are spaced apart by a blank line, and their labels follow the Language in `/config`: Portuguese
  `Contexto` / `Objetivo` / `Observação`, Spanish, French, German and Italian too; any other language, or none,
  keeps `Context` / `Goal` / `Observation`. The Observation sentence is the same every time (in Portuguese: "Na
  dúvida, leia o código; se continuar, pergunte em múltipla escolha com a opção recomendada e o motivo."); in
  another language the model writes it with the same meaning. The Goal always starts with your own verb in the infinitive, so it completes "O objetivo agora é…" (`roda` becomes
  `Rodar`, `não mexe` becomes `Não mexer`); short answers stay as typed.
- A clear Goal: vague words (`isso`, `ele`, `continua`, `opção 2`) are replaced by the subject they point to in the
  last reply, never adding tasks. A yes to something the assistant asked to do names it (`sim, publica` becomes
  `Sim, autorizado: publicar o plugin como v0.12.0.`); an ok to an instruction stays `Ok.`.
- When the Language in `/config` is Portuguese (`pt`, `pt-BR`, `Portuguese`, `português`, `Brazilian Portuguese`),
  the mod always writes the Observation line itself, including in the spelling-only fallback. Other languages rely on
  the model.
- To understand short replies, it reads up to 2000 tokens from the end of the assistant's last reply and uses them
  only to make your words clear, never to add requests. If the Goal of a rewrite (about ten words or more) repeats
  three or more three-word runs from that reply that you did not type, it is dropped and your prompt is sent as
  typed, with a toast saying so.
- When a rewrite is dropped (it repeated the conversation, came back cut short, or the API refused it), a second
  quick call fixes only the writing and that is sent, with a toast saying so. A short reply to a question the
  assistant asked gets the Context "The user answers the assistant's question", in your language. If that fails too,
  or the rewrite timed out, the prompt is sent as typed.
- Last check: when a rewrite of a short draft lost a word or gained too many, or changed a word of code (in
  backticks, `file.ts`, camelCase), it is read once more against the draft and fixed, with the same model. Most
  prompts cost one call only; if the check fails, only the writing is fixed.
- The rewrite's token cap and time limit grow with the prompt's length, so a long paste is rewritten whole. If the
  rewrite still comes back cut short, the prompt is sent as typed, with a toast saying so.
- It also rewrites what you say to luke-voice (the voice assistant), on the terminal as well, while rewriting is on:
  the tasks it starts as subagents, the notes it adds to Claude's running turn and the prompts it submits.
  luke-voice marks where your spoken words start and end (`<user-speech>` and `</user-speech>`), and only those words
  are rewritten. The marks are always taken out before Claude reads the prompt: when rewriting is off or the rewrite
  fails, your words are sent as spoken. Prompts, subagents and notes from any other plugin are sent as they are.
- It works the same in the terminal and in Claude Desktop: a prompt sent from the app is treated as yours, while
  scheduled, background and other-session prompts and `claude -p` runs are left as typed.

## Where the button is

- **Terminal:** the `✦ Prompt Master` button is in the prompt footer, at the right, next to the model.
- **Claude Code Desktop:** the same button, in the footer beside the model picker (for example `Opus 5.5 Baixo`).
  The message bubble shows the rewritten prompt, the text Claude received.

## Update and uninstall

Update (then start a new session):

```
claude plugin marketplace update mod-prompt-master
claude plugin update mod-prompt-master@mod-prompt-master
```

Uninstall:

```
claude plugin uninstall mod-prompt-master@mod-prompt-master
claude plugin marketplace remove mod-prompt-master
```

See the [release notes](https://github.com/lukeware-hub/mod-prompt-master/releases) for what each version changed.

## Renamed from prompt-master

Until 0.9.32 this plugin was `prompt-master`. If you installed it under that name, remove the old install, then
install again with the commands above:

```
claude plugin uninstall prompt-master@prompt-master
claude plugin marketplace remove prompt-master
```

The mod is the same; only the plugin name changed. The command is still `/prompt-master`.

## Limits

- A prompt is always sent: if the rewrite fails, times out or is dropped, it goes as typed (or with only the writing
  fixed).
- It does not run on the Chat and Cowork screens of Claude Desktop.
- The rewrite adds one model call per prompt (two when the last check runs).

## Privacy and safety

Each prompt you send, and up to 2000 tokens from the end of the assistant's last reply, is sent to the Haiku 5.5 model
(low effort) through Claude Code's own model API to be rewritten. Nothing is sent to any other service. Turn
rewriting off with the button or `/prompt-master` to stop it.

## Develop and test

```
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

The tests are in `hooks/register.test.tsx`. `scripts/publish-org.sh` prepares the folder that is uploaded to the
organization library on claude.ai (`prepare` and `clean`); see the comments at its top.

## License

[MIT](LICENSE)

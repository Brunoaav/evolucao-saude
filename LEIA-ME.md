# Minha Evolução

App de evolução clínica (estilo prontuário: QPD, HDA, exame físico, HD, conduta...).
Funciona no teclado do computador, no celular e no iPad com Apple Pencil.
Não tem cadastro obrigatório, não tem servidor fixo — os dados ficam no próprio
aparelho, e sincronizam entre aparelhos só se você configurar o Supabase (opcional).

---

## O site publicado

**https://brunoaav.github.io/evolucao-saude/**

Esse link funciona de qualquer lugar (celular, iPad, computador da empresa, com
qualquer Wi-Fi ou dados). Está publicado via GitHub Pages (repositório
`Brunoaav/evolucao-saude`, conta GitHub pessoal).

(Existiu uma versão anterior no Netlify — `resonant-squirrel-56d52d.netlify.app` —
abandonada porque a conta Netlify ficou sem "créditos" pra novos envios. Não usar
mais esse link, ele ficou desatualizado.)

### Como atualizar o site quando o código mudar

O GitHub não acompanha os arquivos automaticamente — é preciso reenviar:

1. Entrar em [github.com/Brunoaav/evolucao-saude](https://github.com/Brunoaav/evolucao-saude).
2. Clicar em **"Add file" → "Upload files"**.
3. Abrir a pasta `evolucao-saude` no Finder, selecionar todos os arquivos de
   dentro dela (Cmd+A) e arrastar pra essa área do GitHub (substituem os antigos
   automaticamente pelo nome).
4. Role a página, clique **"Commit changes"**.
5. Espera uns 30-60 segundos — o link (`brunoaav.github.io/evolucao-saude/`)
   atualiza sozinho, sem precisar mexer em mais nada.

Inclui também o arquivo `lme-pronto.pdf` (o formulário oficial do LME, já com
CNES, estabelecimento, nome e CNS do médico preenchidos) — sem ele, o botão
"Abrir PDF oficial" dentro de Docs → LME não funciona.

Esse fluxo funcionou direto pelo Firefox. Se o Safari der erro em algum envio,
tente o Firefox antes de qualquer outra coisa (foi o que resolveu da vez anterior).

---

## Como abrir na rede local (sem internet, sem conta)

1. Dê **dois cliques** em `abrir-no-celular.command`.
2. Vai abrir uma janela preta mostrando um endereço, tipo `http://192.168.68.124:8080`.
3. No celular ou iPad, **na mesma rede Wi-Fi**, digite esse endereço no navegador (Safari).
4. Deixe a janela preta aberta enquanto estiver usando. Para desligar, feche a janela.

No Mac, o endereço é `http://localhost:8080`.

---

## O que dá para fazer

| Aba | Serve para |
|---|---|
| **Saúde** | Linha do tempo das evoluções: QPD, HDA, alergia, medicamentos em uso, HPP, histórico familiar, exame físico (ACV/AR/Abd/Ext já vêm com os achados normais de exemplo, é só editar), HD, conduta e prescrição |
| **Estudo** | Em branco por enquanto — avise o que você quer registrar aqui que a gente monta |
| **Ajustes** | Sincronização entre aparelhos, backup e instruções do Plaud/Apple Pencil |

Toque no **+** para começar uma evolução nova. Toque num cartão da linha do tempo
para ver o **texto corrido** pronto (com botão **Copiar texto**) — toque em **✎ Editar**
se precisar mudar algo. Use a busca no topo da aba Saúde pra achar as evoluções de
um paciente específico pelo nome.

### Prescrição

Dentro de cada evolução dá pra adicionar quantos medicamentos quiser (nome,
concentração, posologia). Eles entram automaticamente no texto corrido, numerados,
prontos pra copiar.

Também existe um espaço para **modelos de prescrição por doença de base** (ex.: um
modelo pronto pra HAS, outro pra DM2 etc.), que aplica de uma vez a lista de
medicamentos de uma condição comum. Ainda não tem nenhum cadastrado — assim que
você passar quais doenças e quais medicamentos/doses usar em cada uma, eles entram
no arquivo `app.js` (constante `MODELOS_PRESCRICAO`).

### Onde colar o texto copiado

O botão **Copiar texto** copia a evolução inteira (e a prescrição, se tiver)
formatada como texto corrido. O destino é o **sistema de prontuário do próprio
hospital** onde você estiver (Tasy, MV, Pep, ou o que for) — abra esse sistema
normalmente, entre no campo de evolução/anotação de lá, e cole (Cmd+V ou Ctrl+V).
Este app não se conecta a nenhum sistema de hospital: cada um usa uma plataforma
diferente, geralmente só acessível de dentro da rede do hospital, sem API pública
pra uso individual. A ideia aqui é só te poupar de redigitar tudo — você escreve
uma vez (por voz, caneta ou teclado) aqui, e cola pronto lá.

---

## Como usar o Plaud Note

O Plaud não oferece hoje uma forma de puxar a gravação automaticamente para o site
(a API dele exige Node.js e é feita para um assistente de IA buscar sob pedido, não
para sincronizar sozinha em segundo plano — veja mais abaixo). O caminho mais simples:

1. Grave normalmente no Plaud Note.
2. Abra o app do Plaud, copie a transcrição ou o resumo.
3. Aqui no site, toque em **+ Nova evolução**, cole o texto no campo **HDA**
   (funciona igual a colar em qualquer campo de texto — Cmd+V no computador,
   segurar e colar no celular/iPad).
4. Marque a caixinha **"Veio do Plaud Note"**, logo abaixo do campo HDA.

---

## Como escrever com Apple Pencil no iPad

Dentro de qualquer evolução, toque em **"✎ Adicionar anotação à mão"**. Abre uma
área branca pronta para desenhar — útil para marcar um diagrama, uma assinatura
ou qualquer anotação que você prefira escrever em vez de digitar.

- **"Só aceitar caneta (Apple Pencil)"** vem ativado por padrão: assim você pode
  apoiar a mão no iPad sem desenhar sem querer. Desative se quiser desenhar com o dedo.
- **Desfazer** apaga o último traço. **Limpar** apaga tudo.
- A anotação é salva como imagem dentro da própria evolução.

---

## Sincronizar entre celular, iPad e computador

**Não está ligada até você configurar.** Sem isso, cada aparelho guarda os dados
só nele (no armazenamento do navegador).

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No projeto, vá em **SQL Editor**, cole o conteúdo de `banco.sql` e clique **RUN**.
3. Vá em **Settings → API**, copie a **Project URL** e a chave **anon public**.
4. Abra `config.js` neste app e cole as duas nos campos `url` e `chave`.
5. Recarregue o app, vá em **Ajustes** e crie uma conta (e-mail e senha).
6. Repita o passo 5 em cada aparelho, entrando com a **mesma conta**.

A partir daí, toda evolução criada em um aparelho aparece nos outros.

---

## Backup — leia isto

Os dados ficam no armazenamento do navegador. Eles **somem** se você limpar os dados
do navegador, usar aba anônima, ou trocar de aparelho sem sincronizar.

**Ajustes → Baixar backup (.json)** de vez em quando. Para voltar, é
**Restaurar backup**. É o mesmo arquivo entre computador, celular e iPad.

---

## Instalar como app de verdade (ícone na tela de início)

Isso exige `https://`. Publicar é grátis e leva uns 2 minutos:

1. Crie uma conta em [netlify.com](https://app.netlify.com/drop) ou [vercel.com](https://vercel.com).
2. Arraste a pasta `evolucao-saude` inteira para a área de deploy.
3. Você recebe um link `https://algo.netlify.app` — abra no celular/iPad.
4. **iPhone/iPad:** Safari → Compartilhar → *Adicionar à Tela de Início*.
   **Android:** Chrome → menu ⋮ → *Instalar aplicativo*.

Os dados **não** vão para a internet nesse processo — o app é só HTML/CSS/JS.
Eles só saem do aparelho se você configurar a sincronização pelo Supabase (acima).

---

## Sobre a integração automática com o Plaud Note

Hoje o Plaud não tem uma API pública tradicional. Ele oferece o "Plaud MCP", que:

- Exige **Node.js ≥ 20** rodando localmente (via `npx`) — que este Mac não tem;
- Foi pensado para um assistente de IA (Claude, ChatGPT etc.) buscar a transcrição
  **quando você pedir**, numa conversa — não para esse site puxar sozinho em segundo
  plano, sem você pedir nada;
- Webhooks de verdade (que permitiriam automação) ainda estão listados como
  "em desenvolvimento" pelo próprio Plaud.

Por isso o fluxo aqui é colar a transcrição manualmente no campo HDA. Se um dia você
quiser instalar o Node só para isso, dá pra pedir pro Claude Code buscar a última
gravação do Plaud MCP e colar aqui — mas ainda seria um passo manual, não automático.

---

## Arquivos

```
index.html               estrutura das telas
styles.css               visual
app.js                   toda a lógica
sw.js                    offline e instalação
manifest.json            nome e ícone do app
icone-192.png / 512      ícones
gerar_icones.py          regera os ícones (python3 gerar_icones.py)
abrir-no-celular.command atalho para servir na rede local
config.js                chaves do Supabase (opcional)
sync.js                  lógica de sincronização
banco.sql                schema do banco (Supabase)
```

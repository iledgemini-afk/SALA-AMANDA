# Sala da Amanda — rumo à SEEDF

Plataforma de estudos da Amanda Miranda para o concurso de Professor da SEEDF (banca Instituto Quadrix).
É um `index.html` único para o GitHub Pages, com banco no Supabase e uma função de IA.

```
index.html                              → o site inteiro
supabase/schema.sql                     → banco (tabelas, RLS, bucket de PDFs)
supabase/functions/amanda-ia/index.ts   → IA (questões, mapas, edital, tutor, discursiva)
```

> **Funciona sem configurar nada:** abrindo o `index.html` com o CFG vazio, ele roda em **modo local**
> (dados só no navegador e geradores simples sem IA). Bom para testar antes de ligar o Supabase.

---

## 1. Supabase (10 min)

1. Crie um **projeto novo**, separado da ILED (ex.: `sala-da-amanda`). Os dados dela não se misturam com os da empresa.
2. **SQL Editor** → cole e rode `supabase/schema.sql`. Ele pode rodar de novo sem apagar nada.
   - Cria 14 tabelas, **RLS ligado em todas** (cada usuária só vê o que é dela) e o bucket privado `amanda-arquivos` para os PDFs.
3. **Authentication → Users → Add user**: e-mail e senha da Amanda, com *Auto Confirm User* marcado.
4. **Authentication → Sign In / Providers**: desligue *Allow new users to sign up*. Assim só ela entra.
5. **Settings → API**: copie a *Project URL* e a chave *anon / publishable*.

## 2. Função de IA

A chave da IA fica como segredo no Supabase, nunca no HTML.

**Recomendado: Gemini.** Tem cota gratuita. A chave sai em aistudio.google.com → Get API key.

Pelo terminal (Supabase CLI):

```bash
supabase login
supabase link --project-ref SEU_REF
supabase secrets set GEMINI_API_KEY=sua_chave
# (ou) supabase secrets set ANTHROPIC_API_KEY=sua_chave
supabase functions deploy amanda-ia
```

Pelo painel: **Edge Functions → Deploy a new function → Via Editor**, com o nome `amanda-ia`. Cole o `index.ts` e depois cadastre o segredo em **Edge Functions → Secrets**.

Opcionais: `GEMINI_MODEL` (padrão `gemini-2.5-flash`) e `ANTHROPIC_MODEL`.
A função exige login: só a Amanda, logada, consegue chamar.

## 3. GitHub Pages

1. No topo do `<script>` do `index.html`, preencha:
   ```js
   SUPABASE_URL: 'https://xxxx.supabase.co',
   SUPABASE_ANON_KEY: 'sb_publishable_...',
   ```
   Também dá para colar direto em ⚙ Ajustes → Conexão, sem editar o arquivo.
2. Crie um repositório (ex.: `sala-da-amanda`), suba o `index.html` e ative **Settings → Pages → main / root**.
3. No celular da Amanda: abra o link → menu do navegador → **Adicionar à tela inicial**. Fica com cara de app.

---

## O que tem dentro

| Área | O que faz |
|---|---|
| **Início** | Missão do dia (até 3 tarefas em destaque), check-in de energia que muda a sugestão, “Começar com 2 minutos”, roleta para quando não sabe por onde começar |
| **Foco** | Anel de tempo visível + “termina às”, sprints de 2 a 30 min com pausa marcada, ruído rosa/marrom/branco, modo companhia, estacionamento de distrações, mini-teste ao fim do sprint |
| **Edital & Plano** | Carrega o PDF do edital → a IA monta o **edital verticalizado** do cargo dela (T/Q/R1/R2/R3), explica datas, etapas e alertas e refaz o **ciclo de estudos**. “Replanejar sem culpa” redistribui o que ficou para trás |
| **Biblioteca** | Materiais (texto, PDF, link) lidos em **pílulas** com checagem da ideia principal. Com 1 clique: questões C/E, flashcards, mapa mental, resumo + pegadinhas e áudio. **Pergunte às suas fontes**, estilo NotebookLM, responde citando o material |
| **Mapas mentais** | Coloridos, com zoom, recolher ramos, **modo desafio** (as pontas ficam escondidas até ela lembrar), editar como texto, virar flashcards e baixar SVG |
| **Praticar** | Treino com explicação, **Simulado Quadrix com nota líquida (C − E)**, marcação de certeza antes de responder, caderno de erros automático, revisão espaçada (SM-2), discursiva/estudo de caso com contador de 30 linhas e correção 0–40, criar e importar questões |
| **Minha Sala** | XP e 10 níveis, que montam a **futura sala de aula** dela até a placa “Profª Amanda Miranda” na porta. Também: conquistas, mapa de constância (com 1 escudo por semana), **termômetro do chute** e o método explicado |

### Base provisória
Enquanto o edital não sai, a plataforma começa com uma base montada pelo **Termo de Referência 3/2026** e pelo edital de 2022. Ela já traz 12 questões e 5 flashcards de partida, vários de **classes de palavras**. Quando o edital oficial sair: *Edital & Plano → Carregar edital*. Nada é apagado: o edital antigo fica arquivado, e o progresso, os materiais e as questões são religados pelo nome do tópico.

### Privacidade
Nenhuma informação de saúde vai para a IA. A função recebe só o texto do material e o cargo/área.

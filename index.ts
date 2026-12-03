// =====================================================================
//  SALA DA AMANDA — Edge Function "amanda-ia"
//  Questões (Quadrix C/E), flashcards, mapas mentais, resumos, edital,
//  tutor pelas fontes, discursiva, vídeos do YouTube e leitura de provas anteriores.
//
//  Segredo da IA no Supabase (nunca no HTML): GEMINI_API_KEY ou SALA_AMANDA (ou ANTHROPIC_API_KEY)
//  Opcional: GEMINI_MODEL (força um modelo), ANTHROPIC_MODEL
//  Se um modelo estiver sobrecarregado, tenta de novo e passa para o próximo da lista.
//  (o JWT da Amanda é exigido: só ela, logada, consegue chamar)
// =====================================================================

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ESTILO = `Você é a tutora da plataforma "Sala da Amanda", que prepara a Amanda Miranda para o concurso de
Professor da Secretaria de Educação do DF (SEEDF), banca Instituto Quadrix (itens CERTO/ERRADO, com
penalização: um item errado anula um certo). Escreva em português do Brasil, com frases curtas, linguagem
acolhedora e direta, exemplos concretos do dia a dia da escola e da educação infantil. Nada de enrolação.
Use SOMENTE o conteúdo das fontes fornecidas quando houver fontes; se algo não estiver nelas, diga isso.
Responda APENAS com JSON válido, sem markdown, exatamente no formato pedido.`;

function prompt(tarefa: string, b: any): string {
  const fonte = (b.texto || "").slice(0, 180000);
  const n = Math.min(Math.max(parseInt(b.quantidade) || 10, 1), 30);
  switch (tarefa) {
    case "edital":
      return `Analise o EDITAL abaixo e organize tudo para a candidata ao cargo "${b.cargo || "Professor de Educação Básica"}" área "${b.area || ""}".
Formato:
{"orgao":"","banca":"","cargo":"","resumo":"3 frases",
 "datas":[{"evento":"","data":""}],
 "etapas":[{"nome":"","carater":"eliminatória/classificatória","detalhes":""}],
 "criterios":["regras de pontuação, mínimos, penalização"],
 "alertas":["pegadinhas do edital, documentos, prazos que não pode perder"],
 "orientacoes":["passos práticos e curtos do que fazer agora, em ordem"],
 "disciplinas":[{"nome":"","bloco":"basicos|complementares|especificos","peso":1,"topicos":["tópico curto", "..."]}]}
Regras: copie os tópicos do conteúdo programático APENAS do cargo/área da candidata (e os comuns a todos);
quebre tópicos longos em itens estudáveis de até 12 palavras; peso 1 a 3 conforme número de itens/pontos.
EDITAL:
${fonte}`;
    case "questoes":
      return `Crie ${n} itens no estilo Quadrix CERTO/ERRADO sobre o conteúdo abaixo${b.topico ? ` (tópico: ${b.topico})` : ""}.
Misture ~50% certos e ~50% errados. Os errados devem ter UM erro sutil (troca de número de lei, inversão de
conceito, generalização indevida "sempre/nunca/apenas"), como a banca faz. Varie a dificuldade.
Formato: {"questoes":[{"enunciado":"","gabarito":"C|E","justificativa":"por que está certo/errado em até 2 frases","trecho_fonte":"trecho curto da fonte","dificuldade":1}]}
CONTEÚDO:
${fonte}`;
    case "flashcards":
      return `Crie ${n} flashcards de memorização ativa sobre o conteúdo abaixo. Frente = pergunta curta e
específica (nunca "o que é X?" genérico demais). Verso = resposta em até 25 palavras + um gancho de memória
quando ajudar (rima, sigla, imagem mental).
Formato: {"cards":[{"frente":"","verso":""}]}
CONTEÚDO:
${fonte}`;
    case "mapa":
      return `Monte um MAPA MENTAL do conteúdo abaixo. Raiz = tema central. 3 a 7 ramos principais, cada um com
2 a 5 filhos, profundidade máxima 4. Rótulos de NO MÁXIMO 6 palavras (palavras-chave, não frases).
Se o conteúdo for longo (lei inteira, apostila), os ramos são as grandes partes e os filhos as ideias centrais —
nunca liste artigos ou incisos um por um.
Formato: {"t":"tema","f":[{"t":"ramo","f":[{"t":"subitem","f":[]}]}]}
CONTEÚDO:
${fonte}`;
    case "resumo":
      return `Resuma o conteúdo para estudo rápido.
Formato: {"resumo_curto":"até 5 frases","pontos_chave":["até 8 itens"],"pegadinhas":["como a banca pode tentar enganar"],"explicacao_simples":"explique como para uma colega de trabalho, em 4 frases, com um exemplo da sala de aula"}
CONTEÚDO:
${fonte}`;
    case "explicar":
      return `A candidata respondeu "${b.resposta || "em branco"}" ao item abaixo (gabarito: ${b.gabarito}).
Explique de forma curta e gentil por que o gabarito é esse, qual a pegadinha e um macete para não errar de novo.
Formato: {"explicacao":"até 6 frases","macete":"1 frase"}
ITEM: ${b.enunciado}
JUSTIFICATIVA CADASTRADA: ${b.justificativa || "-"}
${fonte ? "FONTE:\n" + fonte : ""}`;
    case "tutor":
      return `Responda à pergunta da candidata usando SOMENTE as fontes abaixo. Cite o título da fonte entre colchetes
após cada afirmação, ex.: [LDB resumo]. Se a resposta não estiver nas fontes, diga claramente.
Formato: {"resposta":"texto com citações","fontes":["títulos usados"],"pergunta_de_volta":"uma pergunta curta para ela testar se entendeu"}
PERGUNTA: ${b.pergunta}
FONTES:
${fonte}`;
    case "youtube":
      return `Assista a este vídeo de aula do YouTube e transforme-o em material de estudo para concurso.
Formato:
{"titulo":"título curto do vídeo","duracao_aprox":"mm:ss",
 "resumo_curto":"até 5 frases","explicacao_simples":"explique em 4 frases como para uma colega, com exemplo da sala de aula",
 "pontos_chave":["até 10 itens"],"pegadinhas":["o que a banca pode cobrar de forma traiçoeira"],
 "capitulos":[{"tempo":"mm:ss","titulo":"","resumo":"1 frase"}],
 "transcricao":"transcrição limpa e fiel da fala, em parágrafos curtos, cada parágrafo começando com o tempo entre colchetes, ex.: [03:15]"}
Regras: tempos no formato mm:ss (ou h:mm:ss se passar de 1 hora). Se o vídeo tiver mais de 40 minutos,
em vez de transcrição literal escreva NOTAS DE AULA bem detalhadas (com os tempos), sem pular conteúdo.
Remova vícios de fala, propaganda do canal e pedidos de inscrição.`;
    case "prova":
      return `Abaixo está um TRECHO DE UMA PROVA DE CONCURSO${b.fonte ? ` (${b.fonte})` : ""} e o GABARITO OFICIAL.
Extraia TODOS os itens numerados que aparecem no trecho, copiando o enunciado FIEL ao original (corrija só quebras de linha).
- Itens CERTO/ERRADO: tipo "ce", gabarito "C" ou "E".
- Itens de múltipla escolha: tipo "me", alternativas na ordem, gabarito = letra.
- Se o item depende de um texto-base ou de um comando ("Considerando o texto...", "julgue os itens"), coloque no início
  do enunciado, entre colchetes, um resumo de no máximo 25 palavras desse contexto.
- Use o número do item para achar a resposta no gabarito. Item anulado: "anulada": true.
- Sem resposta no gabarito: "gabarito": "".
- "topico" = número do tópico mais próximo da lista abaixo (0 se nenhum servir).
TÓPICOS DO EDITAL:
${b.topicos || "-"}
Formato: {"itens":[{"numero":1,"tipo":"ce","enunciado":"","alternativas":[],"gabarito":"C","anulada":false,"topico":0}]}
GABARITO:
${(b.gabarito || "").slice(0, 30000)}
TRECHO DA PROVA:
${fonte}`;
    case "discursiva_tema":
      return `Proponha um ${b.tipo === "estudo_caso" ? "ESTUDO DE CASO (situação de escola pública do DF, com até 4 perguntas)" : "tema de TEXTO DISSERTATIVO (até 30 linhas)"} no estilo SEEDF/Quadrix para professor, ligado a: ${b.assunto || "legislação educacional, Currículo em Movimento, avaliação formativa, inclusão"}.
Formato: {"tema":"","comando":"o enunciado completo como na prova","criterios":["aspectos que a banca vai avaliar"]}`;
    case "discursiva_corrigir":
      return `Corrija como banca Quadrix (nota de 0 a 40, mínimo 20 para aprovação). Seja justa e encorajadora,
aponte o que mais tira ponto.
TEMA/COMANDO: ${b.comando}
TEXTO DA CANDIDATA:
${b.texto}
Formato: {"nota":0,"criterios":[{"nome":"","nota":0,"max":0,"comentario":""}],"pontos_fortes":[""],"melhorar":[""],"trecho_reescrito":"reescreva o parágrafo mais fraco"}`;
    default:
      throw new Error("tarefa desconhecida: " + tarefa);
  }
}

function extrairJSON(txt: string): any {
  const t = txt.replace(/```json|```/g, "").trim();
  try { return JSON.parse(t); } catch (_) { /* tenta achar o bloco */ }
  const i = t.indexOf("{"), j = t.lastIndexOf("}");
  if (i >= 0 && j > i) return JSON.parse(t.slice(i, j + 1));
  throw new Error("A IA não devolveu JSON");
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ordem de tentativa: o modelo escolhido, depois alternativas (se um estiver lotado, o outro costuma estar livre)
function modelos(): string[] {
  const fixo = Deno.env.get("GEMINI_MODEL");
  const lista = [fixo, "gemini-3.6-flash", "gemini-flash-latest", "gemini-2.5-flash", "gemini-flash-lite-latest"].filter(Boolean) as string[];
  return [...new Set(lista)];
}

async function gemini(p: string, key: string, video?: string, grande?: boolean): Promise<any> {
  const parts: any[] = video ? [{ fileData: { fileUri: video } }, { text: p }] : [{ text: p }];
  let ultimoErro = "erro Gemini";
  for (const model of modelos()) {
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      const cfg: any = { temperature: 0.5, responseMimeType: "application/json" };
      if (video || grande) cfg.maxOutputTokens = 65536;
      if (video && tentativa === 0) cfg.mediaResolution = "MEDIA_RESOLUTION_LOW";
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: ESTILO }] }, contents: [{ role: "user", parts }], generationConfig: cfg }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        const txt = j.candidates?.[0]?.content?.parts?.map((x: any) => x.text).join("") || "";
        try { return extrairJSON(txt); } catch (e) { ultimoErro = String((e as Error).message); continue; }
      }
      ultimoErro = j.error?.message || `erro Gemini (${r.status})`;
      if (r.status === 404) break;                                   // modelo não existe: vai para o próximo
      if (r.status === 503 || r.status === 429 || r.status >= 500) { await espera(1200 * (tentativa + 1)); continue; } // lotado: espera e tenta
      if (r.status === 400 && video && tentativa === 0) continue;     // tenta sem a resolução baixa
      throw new Error(ultimoErro);                                   // chave inválida etc.: não adianta insistir
    }
  }
  throw new Error("O Google está com muita procura agora. Tente de novo em alguns minutos. (" + ultimoErro + ")");
}

async function claude(p: string, key: string): Promise<any> {
  const model = Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 16000, system: ESTILO, messages: [{ role: "user", content: p }] }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || "erro Claude");
  const txt = (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
  return extrairJSON(txt);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const body = await req.json();
    const p = prompt(body.tarefa, body);
    const gk = Deno.env.get("GEMINI_API_KEY") || Deno.env.get("SALA_AMANDA");
    const ak = Deno.env.get("ANTHROPIC_API_KEY");
    if (!gk && !ak) throw new Error("Configure GEMINI_API_KEY ou ANTHROPIC_API_KEY nos segredos do Supabase");
    let out;
    if (body.tarefa === "youtube") {
      if (!gk) throw new Error("Resumo de YouTube precisa da chave do Gemini. Enquanto isso, cole a transcrição do vídeo.");
      if (!/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(body.url || "")) throw new Error("Link do YouTube inválido");
      out = await gemini(p, gk, body.url);
    } else if (gk) {
      try { out = await gemini(p, gk, undefined, body.tarefa === "prova"); }
      catch (e) { if (ak) out = await claude(p, ak); else throw e; }
    } else out = await claude(p, ak!);
    return new Response(JSON.stringify(out), { headers: { ...CORS, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ erro: String((e as Error).message || e) }), {
      status: 200, headers: { ...CORS, "content-type": "application/json" },
    });
  }
});

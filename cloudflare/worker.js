/**
 * Cloudflare Worker — integração do pré-briefing com Notion.
 *
 * Secrets/variables obrigatórias no painel Cloudflare:
 *   NOTION_TOKEN          Secret: token da integração Notion
 *   NOTION_DATA_SOURCE_ID Variable: 3f68c25e-ddb9-805f-9101-000be42d93a3
 *
 * Não colocar o token no repositório, no HTML ou no JavaScript do navegador.
 */

const ALLOWED_ORIGIN = "https://janineconsultor-code.github.io";
const NOTION_VERSION = "2025-09-03";

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin || ALLOWED_ORIGIN,
      "Vary": "Origin"
    }
  });
}

function chunks(value, size = 1800) {
  const text = String(value || "");
  const output = [];
  for (let i = 0; i < text.length; i += size) {
    output.push({ type: "text", text: { content: text.slice(i, i + size) } });
  }
  return output.length ? output : [{ type: "text", text: { content: " " } }];
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) {
      return json({ ok: false, error: "Origem não autorizada." }, 403, ALLOWED_ORIGIN);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST") {
      return json({ ok: false, error: "Método não permitido." }, 405, origin);
    }

    if (!env.NOTION_TOKEN || !env.NOTION_DATA_SOURCE_ID) {
      return json({ ok: false, error: "A integração ainda não está configurada." }, 503, origin);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ ok: false, error: "Não foi possível ler os dados do formulário." }, 400, origin);
    }

    // Campo-armadilha anti-spam. Deve permanecer vazio para utilizadores reais.
    if (String(form.get("website") || "").trim()) {
      return json({ ok: false, error: "Submissão inválida." }, 400, origin);
    }

    const submissionId = String(form.get("submission_id") || "").trim();
    const brand = String(form.get("marca") || "").trim();
    const email = String(form.get("email") || "").trim();

    if (!submissionId || !/^[a-zA-Z0-9-]{20,80}$/.test(submissionId) ||
        !brand || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: "Faltam dados obrigatórios ou o identificador é inválido." }, 422, origin);
    }

    const fields = {};
    for (const [key, value] of form.entries()) {
      if (key === "website" || key === "submission_id" || value instanceof File) continue;
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        fields[key] = Array.isArray(fields[key]) ? [...fields[key], value] : [fields[key], value];
      } else {
        fields[key] = value;
      }
    }

    const notionHeaders = {
      "Authorization": `Bearer ${env.NOTION_TOKEN}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json"
    };

    try {
      // Verifica se esta submissão já foi registada. Permite repetir o envio
      // com o mesmo ID sem criar um segundo pedido.
      const duplicateResponse = await fetch(
        `https://api.notion.com/v1/data_sources/${env.NOTION_DATA_SOURCE_ID}/query`,
        {
          method: "POST",
          headers: notionHeaders,
          body: JSON.stringify({
            page_size: 1,
            filter: {
              property: "Texto",
              rich_text: { contains: submissionId }
            }
          })
        }
      );

      if (!duplicateResponse.ok) {
        const detail = await duplicateResponse.text();
        console.error("Notion query error:", duplicateResponse.status, detail);
        return json({ ok: false, error: "Não foi possível verificar duplicados no Notion." }, 502, origin);
      }

      const duplicateData = await duplicateResponse.json();
      if (duplicateData.results && duplicateData.results.length > 0) {
        return json({ ok: true, duplicate: true }, 200, origin);
      }

      const record = [
        `ID de submissão: ${submissionId}`,
        `Recebido em: ${new Date().toISOString()}`,
        "",
        ...Object.entries(fields).map(([key, value]) => {
          const label = key.replace(/\[\]$/, "");
          const text = Array.isArray(value) ? value.join(", ") : String(value);
          return `${label}: ${text}`;
        })
      ].join("\n");

      const createResponse = await fetch("https://api.notion.com/v1/pages", {
        method: "POST",
        headers: notionHeaders,
        body: JSON.stringify({
          parent: { type: "data_source_id", data_source_id: env.NOTION_DATA_SOURCE_ID },
          properties: {
            "Projeto/Pedido": {
              title: [{ type: "text", text: { content: brand.slice(0, 2000) } }]
            },
            "Texto": { rich_text: chunks(record) }
          }
        })
      });

      if (!createResponse.ok) {
        const detail = await createResponse.text();
        console.error("Notion create error:", createResponse.status, detail);
        return json({ ok: false, error: "O Notion não confirmou o registo do pedido." }, 502, origin);
      }

      return json({ ok: true, duplicate: false }, 200, origin);
    } catch (error) {
      console.error("Worker error:", error);
      return json({ ok: false, error: "Falha de comunicação com o Notion. Podes tentar novamente." }, 502, origin);
    }
  }
};

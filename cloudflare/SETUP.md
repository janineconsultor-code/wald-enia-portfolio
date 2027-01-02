# Configuração do Cloudflare Worker — Pré-briefing

Este Worker recebe os campos textuais do formulário, regista o pedido na base de dados **Pedidos de projetos** do Notion e devolve confirmação ao site. Depois da confirmação, o próprio formulário continua a enviar os anexos pelo FormSubmit, sem alterar esse serviço nesta fase.

## 1. Criar o Worker

1. Inicia sessão em https://dash.cloudflare.com/
2. Abre **Workers & Pages** e cria um Worker.
3. Dá-lhe o nome `waldenia-prebriefing`.
4. Copia o conteúdo de `cloudflare/worker.js` para o editor e publica.

## 2. Configurar a ligação ao Notion

1. Cria uma integração interna em https://www.notion.so/profile/integrations.
2. Dá-lhe acesso à página/base de dados **Pedidos de projetos**. Sem essa partilha, a API não consegue criar registos.
3. Copia o token da integração.
4. No Worker, abre **Settings → Variables and Secrets**:
   - adiciona `NOTION_TOKEN` como **Secret** (não como variável de texto simples);
   - adiciona `NOTION_DATA_SOURCE_ID` como variável de texto com o valor `3f68c25e-ddb9-805f-9101-000be42d93a3`.
5. Guarda e volta a publicar o Worker.

## 3. Ligar o site

1. Copia o URL HTTPS atribuído ao Worker, por exemplo `https://waldenia-prebriefing.<subdominio>.workers.dev`.
2. Em `script.js`, substitui a string vazia em `NOTION_WORKER_URL` pelo URL real.
3. Guarda a alteração no GitHub Pages.

## 4. Teste obrigatório antes de divulgar

1. Envia um pedido de teste com dados fictícios e sem anexos.
2. Confirma que aparece uma linha em **Pedidos de projetos**.
3. Confirma que o e-mail do FormSubmit continua a chegar e que os anexos seguem correctamente.
4. Repete o envio sem alterar o identificador na mesma página: o Worker deve reconhecer o duplicado.
5. Testa uma submissão com anexo e confirma o redireccionamento para `obrigado.html`.

## Comportamento e limites

- O token do Notion fica apenas nos Secrets da Cloudflare.
- O Worker só aceita pedidos vindos da origem GitHub Pages indicada no código.
- Os ficheiros não são enviados para o Notion; continuam no fluxo FormSubmit.
- A base de dados actual tem apenas as propriedades `Projeto/Pedido` e `Texto`. Por isso, os restantes campos do pré-briefing são guardados no conteúdo de `Texto`, sem alterar o esquema actual.
- O Worker verifica o ID de submissão antes de criar a página, para evitar duplicados em novas tentativas.
- A configuração não fica activa até o URL real do Worker ser colocado em `script.js` e o teste ser concluído.

## Segurança

Nunca coloques o token do Notion no repositório GitHub, em `index.html`, em `script.js`, em mensagens públicas ou em capturas de ecrã. Se o token for exposto, revoga-o e cria outro.

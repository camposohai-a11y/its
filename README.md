# Portal Plangecon — Biblioteca de ITs

Biblioteca online para consulta rápida em campo, com registros centralizados no Supabase. A página inicial permite buscar ITs por título e ID; o detalhe separa o PDF da documentação das evidências de treinamento.

## Administração e arquivos

O acesso discreto ao painel está no rodapé. O painel usa a palavra `abrir`, sem uma autenticação real. Ela está no código público do app e no endpoint: qualquer visitante pode encontrar e usar o painel para cadastrar, editar ou excluir ITs, documentos e evidências. Esse mecanismo é apenas uma barreira visual, não controle de acesso. Não use para dados confidenciais ou evidências pessoais. Para proteção efetiva, substitua por autenticação no servidor antes de publicar com informação sensível.

Os registros ficam em `public.it_records`; PDFs de IT no bucket `it-pdfs` (leitura pública); evidências em bucket privado `it-evidence`, com links temporários gerados pelo endpoint. Como a palavra de acesso é pública, evidências também podem ser acessadas por visitantes que descubram o fluxo. Obtenha autorização e não envie informações pessoais/confidenciais até implantar autenticação individual. Não há segredo de service role no cliente.

O painel permite cadastrar/editar/excluir ITs, enviar/substituir a documentação em PDF e adicionar/remover evidências PDF/JPG/PNG. Confirmações aparecem antes de exclusões. A importação de planilhas não faz parte do fluxo principal de manutenção.

## Dados e publicação

A planilha real não foi fornecida; não foram inventados registros nem validados quantidade ou ID 173640. Os arquivos são vinculados à chave estável da IT. Publique o frontend em uma URL HTTPS estável para compartilhamento e uso em QR Code.

## Desenvolvimento

Stack: React, TypeScript, Vite, Tailwind, React Router, Supabase JS e SheetJS (`xlsx`).

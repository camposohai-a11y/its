# Portal Plangecon — Biblioteca Digital de ITs

Portal React/Vite para consulta compartilhada, importação revisável de planilhas e administração de Instruções de Trabalho. Os registros ficam no Supabase e PDFs no bucket central `it-pdfs`; não há persistência local como fonte oficial.

## Backend configurado

O projeto usa o Supabase associado ao app. A tabela `public.it_records` foi criada com leitura pública e escrita somente pelo service role no Edge Function `it-admin`. PDFs são lidos do bucket público `it-pdfs`; uploads e exclusões são executados pela função usando a credencial de serviço, nunca exposta ao navegador.

Configure o segredo `PLANGECON_ADMIN_PASSWORD` para a função `it-admin` em **Supabase → Edge Functions → Manage Secrets**. Sem esse segredo, a área administrativa responde que ainda não está configurada. A senha é validada no servidor, mas é um controle simples compartilhado, não autenticação forte: use apenas como barreira inicial e não para dados confidenciais. Sessão de conveniência fica no `sessionStorage` deste navegador.

## Uso e importação

- Consulta pública: `/`; detalhe: `/it/:id`; administração: `/admin`.
- Na administração, informe a senha, importe `.xlsx` ou `.xls`, revise e confirme. Registros que não constam no arquivo não são apagados.
- Correspondências idênticas reconciliam com a chave estável existente e mantêm o PDF. Linhas com o mesmo ID ART mas conteúdo divergente permanecem como registros separados para análise.
- Também é possível cadastrar/editar/excluir registros e anexar ou substituir PDFs.
- Planilha real não fornecida: não foram inventados registros nem validados os 35 itens ou o ID 173640.

## Publicação e QR Code

Publique o frontend em uma URL estável HTTPS e use essa URL pública como destino do QR Code. A persistência do banco e dos arquivos é centralizada, mas a publicação do frontend ainda precisa ser feita no serviço de hospedagem escolhido. A configuração Supabase já aponta ao projeto associado ao app. Não adicione chaves secretas ao frontend.

## Desenvolvimento

Stack: React, TypeScript, Vite, Tailwind, React Router, Supabase JS e SheetJS (`xlsx`). O preview de desenvolvimento é gerenciado pelo ambiente do projeto.

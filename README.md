# Portal Plangecon — Biblioteca Digital de ITs

Aplicação React/Vite para consulta, importação e administração local de Instruções de Trabalho.

## Uso

A interface de consulta fica em `/`; o detalhe de cada registro é acessado por sua chave interna (`/it/:id`) e o painel de teste fica em `/admin`. No painel, importe arquivos `.xlsx` ou `.xls`, confira a prévia e confirme a gravação. Também é possível criar/editar registros e anexar ou substituir PDFs.

## Persistência e segurança

Os registros e PDFs são guardados no IndexedDB do navegador. Não há sincronização entre dispositivos, cópia centralizada ou autenticação administrativa segura. Limpar os dados do navegador pode apagar os documentos. O painel é apenas para teste; não coloque dados sensíveis nele. Uma publicação compartilhada exige backend centralizado, autenticação, permissões e armazenamento de arquivos seguro.

A planilha real não foi anexada ao projeto, portanto nenhum dado demonstrativo foi inventado e sua contagem ou conteúdo não foi validado. Importações futuras acrescentam linhas e não removem registros ausentes do arquivo.

## Desenvolvimento

O projeto usa React, TypeScript, Vite, Tailwind e SheetJS (`xlsx`). Inicie a aplicação pelo ambiente de desenvolvimento do projeto.

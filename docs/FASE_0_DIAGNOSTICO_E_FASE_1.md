# Funcional Spartan — Fase 0 e Fase 1

Este documento registra o diagnóstico fornecido pelo proprietário e o escopo seguro da primeira integração visual.

## Diagnóstico fornecido pelo proprietário
- Repositório correto: chrisbeta44-ship-it/funcional-spartan.
- Diretório Desktop\\SITE é de outra loja e fica fora do escopo.
- Aplicação estática em HTML/CSS/JavaScript, sem framework/roteador.
- Rotas existentes: `/`, `/cadastro/index.html`, `/aluno/index.html`, `/admin/index.html`.
- Supabase ativo com 29 tabelas públicas com RLS habilitado.
- Dados existentes incluem alunos, assinaturas, pagamentos, presenças, aulas, avaliações e treinos; conjuntos `gym_*` vazios.
- Admin autentica via Supabase Auth e a autorização depende de `is_funcional_spartan_admin()`/lista privada. A conta de teste não estava na lista e o painel encerrou a sessão; não alterar essa lista sem instrução explícita.
- O portal do aluno usa `students.auth_user_id` e bloqueia status não ativo.
- Repositório contém 4 SQL migrations versionadas; Supabase registra 36 aplicadas. Histórico não é totalmente reproduzível a partir do Git atual.
- Já existem admin/dashboard, relatórios, alunos e aprovação, mensalidades/assinaturas, baixa manual, agenda/confirmações, editor do site, configuração do portal, comunicados, lembretes, avaliações, treinos e equipe restrita.
- Portal existente tem perfil, pagamentos/PIX, agenda/confirmações, avaliações, evolução, treinos, comunicados, histórico e ranking.
- Faltam/parciais: CRM/oportunidades, contratos e assinatura eletrônica, caixa/despesas/estornos completos, permissões granulares, auditoria central, operações financeiras transacionais.
- Recebimento atual grava pagamento e, em outra chamada, atualiza vencimento; falha parcial pode deixar estado divergente.
- Agenda tem constraint que aceita apenas aulas às quartas-feiras.
- Cadastro atual força `enrollment_type='external'` e o opt-in WhatsApp é obrigatório e sempre marcado como true.
- Supabase security advisor: proteção contra senhas vazadas desativada; revisar funções SECURITY DEFINER acessíveis a authenticated antes de ampliar autorização.
- Auditoria reportada foi de código/metadados; site publicado não foi validado em navegador; documentação Next Fit ainda não foi pesquisada artigo por artigo.

## Fase 1 — integração da Landing Page
- Substituir conteúdo da rota `/` sem alterar rotas dos diretórios.
- Preservar HTML estático, CSS e JS atuais; não introduzir framework.
- Preservar consultas Supabase atuais de `pricing_rules` e `classes` e o comportamento do menu móvel.
- Botões devem apontar para rotas existentes: `/cadastro/index.html`, `/aluno/index.html`, `/admin/index.html`.
- Links de plano incluem parâmetro de plano, mas formulário atual não o consome. Registrar como gap; não afirmar que pré-seleciona plano até corrigir no escopo posterior.
- Manter assets oficiais em `/assets/`, não usar símbolos fictícios se logo/mascote existem.
- Verificar CSS, JS, service worker, cache e PWA/Capacitor. O service worker pode servir versão antiga; versionar/invalidar cache com cuidado.
- Não tocar no banco, auth, lista de administradores nem migrations nesta fase.

## Critérios de aceite da Fase 1
1. `/` serve a nova Landing Page integrada ao estilo oficial.
2. Preços continuam vindo de `pricing_rules`.
3. Horários continuam vindo de `classes`.
4. Cadastro vai à rota atual.
5. Aluno vai à rota atual.
6. Admin vai à rota atual e preserva checagem de autorização.
7. Menu móvel abre/fecha e navega corretamente.
8. Site estático/PWA continua carregando assets e service worker.
9. Testes mobile/desktop e smoke test publicado foram executados ou explicitamente marcados como não executados.
10. Nenhuma tabela, política, usuário, migration ou dado foi alterado.

## Próxima fase — gaps não devem ser resolvidos incidentalmente
- Consumir query param `plan` ou `enrollment_type` no cadastro e validar valor no servidor.
- Corrigir consentimento de WhatsApp para ser opcional e separar mensagens operacionais de marketing, com prova do aceite.
- Criar permissões granulares e auditoria após desenho de threat model/RLS.
- Revisar SECURITY DEFINER e leaked password protection.
- Resolver estratégia para histórico das 36 migrations aplicadas versus 4 no repositório, com baseline/snapshot reproduzível sem reaplicar migrations destrutivas.
- Corrigir fluxo de pagamento + renovação para ser atômico/idempotente.
- Revisar constraint de agenda quartas-feiras somente após confirmar regra de negócio.

## Regras de trabalho
- Auditar e mapear antes de implementar.
- Reutilizar tabelas e funções atuais; nenhuma tabela conceitual deve ser criada sem prova de necessidade.
- Cada alteração de banco exige migration mínima, análise de RLS e plano de rollback.
- Não modificar credenciais/lista privada de admin para fazer conta de teste entrar.
- Não declarar smoke test visual se navegador publicado não foi efetivamente testado.
# Integração Spartan System + Funcional Spartan

## Estado desta etapa

O Spartan Gym local foi configurado para usar o projeto Supabase existente `funcional-spartan` (`jdbpfrmjbwhtxrtcxjur`) em modo de consulta. Nenhum projeto, banco, tabela, usuário, senha, política, função, trigger, arquivo ou configuração de produção foi alterado. `spartan-loja` permanece fora desta integração.

- O navegador inicializa Supabase Auth com a chave publicável do projeto existente. Não há chave `service_role` nem segredo no cliente.
- O login remoto usa Auth existente e exige aprovação pela RPC já existente `is_funcional_spartan_admin()` antes de carregar dados.
- O usuário pode alternar a visualização entre `gym_*` e Funcional. As consultas usam campos explicitados, paginação, RLS e mapeadores separados.
- A tabela `gym_members` é consultada sem `cpf_hash` ou outros identificadores sensíveis desnecessários.
- No modo remoto, cadastro, edição, recebimentos, check-in manual, importações, configurações e outras gravações são bloqueados. Telas sem mapeamento remoto exibem aviso; dados locais de demonstração não são apresentados nelas.
- O modo local e suas chaves de armazenamento continuam disponíveis pelo alternador de login.

O cliente usa a versão fixada do SDK oficial Supabase JS. A chave publicável é própria para clientes de navegador, mas a segurança depende das políticas RLS: [instalação do Supabase JS](https://supabase.com/docs/reference/javascript/installing), [lançamento 2.120.0](https://github.com/supabase/supabase-js/releases).

## Mapeamentos remotos existentes

| Área | Tabelas consultadas | Observação |
| --- | --- | --- |
| Spartan Gym | `gym_members`, `gym_plans`, `gym_memberships`, `gym_invoices`, `gym_payments`, `gym_attendance`, `gym_workouts`, `gym_workout_exercises`, `gym_assessments`, `gym_settings` | Cobranças e pagamentos permanecem distintos; nenhuma escrita é enviada. |
| Funcional Spartan | `students`, `subscriptions`, `payments`, `classes`, `attendance`, `funcional_workouts`, `funcional_workout_exercises`, `funcional_assessments`, `funcional_announcements`, `pricing_rules`, `funcional_site_settings` | Mantém os registros e a modalidade Funcional nas tabelas atuais. |
| Auth | Supabase Auth e RPC existente `is_funcional_spartan_admin()` | Não cria conta, redefine senha nem muda políticas. |

Cada modo consulta apenas suas tabelas e marca os registros com a modalidade correspondente. Isso é separação de interface e de fonte de dados, ainda não uma nova autorização por modalidade aplicada no banco.

## Proposta de mudanças no Supabase para uma etapa de escrita

Nenhuma das mudanças abaixo foi executada. Antes de qualquer DDL, é necessário revisar o SQL integral das tabelas, constraints, funções, triggers e políticas RLS em vigor, incluindo as referências `auth.uid()` e os privilégios efetivos.

### Tabelas que não devem ser recriadas

Manter como fontes operacionais `students`, `subscriptions`, `payments`, `attendance`, as tabelas Funcional relacionadas e as tabelas `gym_*` já existentes. Não copiar registros para um segundo banco nem criar versões paralelas de contratos, cobranças, pagamentos ou presenças.

### Tabelas/colunas candidatas

1. **`gym_members.auth_user_id` (coluna opcional e FK para `auth.users.id`)**: candidata apenas se a conferência de duplicidades e a regra de identidade confirmarem que cada matrícula aponta para uma conta Auth. Criar índice não único inicialmente; aplicar unicidade somente após auditar compartilhamentos e dados existentes.
2. **`spartan_user_units` (tabela de vínculo a avaliar)**: poderia registrar `auth_user_id`, `unit_id`, estado e datas, com chave única `(auth_user_id, unit_id)`. Só criar se os vínculos existentes em `students.auth_user_id`, `gym_staff.auth_user_id` e as relações de aluno confirmarem que não há estrutura equivalente escondida em schema privado.
3. **`spartan_user_permissions` (tabela de concessões a avaliar)**: permissões explícitas por usuário, unidade e recurso/ação; evitar papel administrativo genérico. Talvez possa ser substituída por vínculos a papéis já existentes; não criar até inventariar os grants atuais.

Os nomes acima são propostas, não estruturas aplicadas. Não se propõe tabela duplicada de aluno, contrato ou pagamento.

### Relacionamentos propostos

- `students.auth_user_id` existente → `auth.users.id`.
- Candidata `gym_members.auth_user_id` → `auth.users.id`, após reconciliação de pessoas e sem alterar senha/conta.
- Candidata `spartan_user_units.auth_user_id` → `auth.users.id`; linha por unidade autorizada.
- `gym_memberships.member_id` → `gym_members.id`; `gym_memberships.plan_id` → `gym_plans.id`.
- `gym_invoices.member_id` → `gym_members.id`; `gym_invoices.membership_id` → `gym_memberships.id`.
- `gym_payments.invoice_id` → `gym_invoices.id`; validar também `member_id` contra a mesma matrícula.
- `subscriptions.student_id` → `students.id`; `payments.subscription_id` → `subscriptions.id`.
- `attendance.student_id` → `students.id`; validar a relação opcional a `classes.id` conforme a regra de presença.

Os vínculos operacionais existentes devem ser preservados. Uma pessoa nas duas modalidades terá dois vínculos operacionais, com uma mesma conta Auth apenas quando a identidade for confirmada.

### Políticas RLS necessárias antes de habilitar gravações

- Manter RLS ligado em todas as tabelas.
- Definir funções auxiliares `SECURITY DEFINER` somente se indispensáveis, com `search_path` fixo/vazio, privilégios mínimos e revisão de `EXECUTE`.
- Implementar política por `auth.uid()` + concessão explícita da unidade + permissão específica (`students.read`, `memberships.write` etc.).
- Restringir leitura/escrita em `gym_*` à unidade Spartan Gym e em tabelas Funcional à unidade Funcional; a seleção do menu não substitui RLS.
- Restringir colunas sensíveis e Storage por unidade/proprietário; não expor hashes de CPF nem dados médicos além do necessário.
- Criar políticas separadas por operação (SELECT/INSERT/UPDATE/DELETE), com `WITH CHECK` para impedir troca de unidade e alteração de proprietário.
- Revisar a RPC `is_funcional_spartan_admin()` e políticas atuais que dependem de allowlist administrativa: hoje a checagem existente não demonstra por si só autorização granular por unidade.

### Funções e triggers a avaliar

- Trigger de perfil/vínculo após cadastro Auth apenas se o fluxo de criação de conta já for compatível; não criar contas duplicadas nem alterar senhas.
- Restrições/validações para evitar associação de uma cobrança a aluno ou modalidade diferente.
- Funções transacionais para matrícula, fatura e pagamento, se necessário, para que os registros relacionados sejam consistentes.
- Não duplicar triggers já existentes. Inventariar primeiro os triggers de `students`, `gym_members`, contratos/assinaturas, pagamentos e presença.

### Impacto potencial no Funcional

Adicionar uma coluna anulável ou tabela de concessões pode ser compatível se não tornar campos obrigatórios nem mudar políticas atuais. Alterar policies, helper functions, triggers ou o fluxo de Auth pode interromper a área de aluno, cadastro, presença, pagamentos e o site publicado. Por isso, a etapa de schema precisa de backup/rollback, testes em staging e revisão de dependências antes da produção.

## Pendências de produto e integração

- Confirmar quais colunas e relações representam pessoa/aluno nas duas modalidades e como deduplicar sem mesclar pessoas incorretamente.
- Validar com uma sessão autorizada se as consultas selecionadas estão permitidas pelas RLS atuais; este trabalho não autenticou com credenciais do usuário nem alterou o Auth de produção.
- Incluir demais tabelas remotas (equipe, arquivos, horários e demais configurações) após rever suas políticas e modelo de dados.
- Construir gravações apenas depois de aprovar o inventário de alterações e o desenho de permissões.
- O `index.html` usa um SDK remoto por CDN; para distribuição offline ou produção resiliente, avaliar servir a dependência localmente e publicar o Spartan Gym em origem HTTPS autorizada pelo projeto.

## Verificação local

`node --check app.js` e `node --test tests/core.test.js` passaram (9 testes), incluindo mapeamento isolado por modalidade, ausência de operações de escrita no repositório e rejeição de chave secreta pelo cliente. Os testes usam dados simulados e não acessam o Supabase. A navegação visual e login real não foram executados.

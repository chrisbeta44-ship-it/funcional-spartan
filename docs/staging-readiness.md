# Preparação do Spartan System para staging

## Estado desta etapa

- O Spartan Gym segue como interface principal local em `/` e painel em `/admin/`.
- A rota local `/funcional/` encaminha para o site publicado atual do Funcional; ela não copia nem modifica o repositório Funcional.
- O projeto do Funcional no GitHub foi auditado na branch `main` e em `codex/landing-page-phase-1`. A branch visual substitui a home, mas ainda é o produto Funcional e não contém o painel Spartan Gym.
- O Spartan Gym não possuía metadados Git. Foi inicializado um repositório local em `codex/spartan-system-master`; não há remoto nem push.
- `data/seed-profile.js` contém dados pessoais do proprietário e está ignorado pelo Git. O servidor local o injeta apenas em `/admin/`; o preview carrega `data/seed-profile.public.js`, que não inclui aluno ou conta pré-preenchidos.
- O pacote visual fornecido foi aplicado ao hero. A imagem do hero é conceitual; fotos reais da estrutura ainda não foram fornecidas.
- A proposta contém os quatro preços usados na seção comercial. Eles estão marcados como referências não confirmadas; não vêm do banco nem de `pricing_rules` do Funcional.
- O WhatsApp, endereço, mapa e Instagram seguem desativados porque não foram confirmados nesta etapa.

## Supabase e segurança

- O projeto de produção `funcional-spartan` contém tabelas de ambas as modalidades; tabelas `gym_*` estavam vazias na auditoria e as tabelas Funcional têm registros reais.
- As tabelas `gym_*` têm RLS ativado. As policies administrativas consultadas delegam acesso à função `is_funcional_spartan_admin()`, portanto ainda não demonstram separação de permissões por modalidade nem autorização própria do painel Gym.
- O `data/backend-config.js` local ainda aponta para o projeto Supabase de produção em modo somente leitura. Não publique esta pasta em Pages até substituir essa configuração por uma instância de staging e revisar o login remoto.
- Nenhuma tabela, policy, usuário Auth, arquivo, função ou dado foi alterado. Nenhuma migration foi aplicada.

## Bloqueios para publicar um preview funcional

1. Criar uma base de staging separada, com Auth próprio e dados fictícios. Não existe projeto/branch de staging disponível nesta conta até a auditoria.
2. Confirmar a organização Supabase de destino e revisar o custo informado antes de criar infraestrutura.
3. Desenhar autenticação e RLS para o Spartan Gym. A policy atual ligada ao administrador Funcional não pode ser tratada como autorização já aprovada para o Gym.
4. Integrar os repositórios sem colidir `/admin/` do Gym com o painel Funcional existente; manter o Funcional disponível sob rota própria e preservar login/cadastro/área do aluno.
5. Remover dados pessoais de teste e substituir qualquer referência de produção por configuração de staging antes de um deploy preview.
6. Confirmar os preços, WhatsApp e endereço antes de publicar informações comerciais.

## Rotas locais verificadas

| Rota | Destino |
|---|---|
| `/` | Landing pública da Academia Spartan |
| `/admin/` | Painel administrativo Spartan Gym, com arquivos e módulos da pasta local |
| `/aluno/` | Entrada provisória que encaminha alunos do Funcional ao acesso atual |
| `/funcional/` | Página de encaminhamento para os acessos atuais do Funcional Spartan |

O servidor local usa `node scripts/serve.js` e escuta somente em `127.0.0.1`.

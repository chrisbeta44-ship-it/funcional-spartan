# Mapa de referência da central de ajuda Next Fit

Este mapa resume os módulos e fluxos da central oficial consultada em 8 de dezembro de 2026. Ele descreve comportamentos funcionais para orientar uma implementação própria no Spartan Gym; não copia textos, imagens, marca ou código do fornecedor. A central contém centenas de tutoriais, incluindo procedimentos repetidos por modalidade de negócio, dispositivo e integração. O escopo abaixo percorre todas as categorias visíveis no catálogo e detalha os fluxos relevantes para uma academia.

## Catálogo de áreas encontrado

| Área da central | Aplicação considerada para o Spartan Gym |
|---|---|
| Clientes, avaliações físicas e graduações | Cadastro completo, perfis, histórico, evolução e avaliações. Graduações ficam fora do primeiro escopo. |
| Dashboards | Indicadores operacionais, períodos, comparativos, renovações, frequência e pendências. |
| Contratos | Planos vendidos aos alunos, modalidades, duração, validade, status, pausas e renovação. |
| CRM | Leads, oportunidades, atividades e acompanhamento local. Automações de mensagens dependem de integração futura. |
| Agenda | Grade de horários, aulas, capacidade, instrutores, locais, matrícula, presença, falta e filtros. |
| Financeiro | Vendas, contas a receber, recebimentos, caixa, contas financeiras, despesas e relatórios. Somente registro local, sem gateway. |
| Comandas | Registro simplificado de consumos e vendas; pode ser adicionado após o fluxo de estoque. |
| Produtos e serviços | Catálogo, estoque, níveis mínimos, entradas, saídas e histórico. |
| Treinos e WOD | Biblioteca, prescrição, exercícios, sessões, demonstrações, PSE e relatórios de treino. WOD é opcional para a Spartan. |
| Relatórios | Estatísticas de clientes, contratos, financeiro, fluxo de caixa e atividade. |
| Configurações gerais | Campos, usuários, permissões, identidade visual, regras e preferências da unidade. |
| Aplicativo do aluno e aplicativo do gestor | Requisitos futuros; a versão atual é administrativa e local. |
| Catracas e equipamentos | Documentação de integração, estado do dispositivo e diagnóstico. A Spartan permanece no simulador, sem enviar comandos. |
| Multiunidades | Não necessário enquanto houver uma unidade. |
| Treinamentos, dúvidas frequentes e políticas | Conteúdo de apoio, sem necessidade de reproduzir essas telas no sistema. |

## Recursos excluídos a pedido

Não incluir produtos comerciais/assinaturas oferecidos pelo Next Fit, Next Fit Pay, reconhecimento facial, inteligência de cobrança, site de vendas, site de reservas/agendamentos, ClassPass, Metodologia Gustavo Borges, agrupador de links, renegociações, fornecedores, cupons e emissão de NFS-e. O item “planos” foi esclarecido como as ofertas comerciais do Next Fit; os contratos e planos cobrados dos alunos continuam no escopo da academia. Nenhum destes recursos excluídos deve aparecer como botão ativo ou integração no Spartan Gym.

## Fluxos de referência priorizados

### Cadastro e perfil do aluno

Fluxo: localizar por nome/CPF → criar ou abrir ficha → preencher contatos e dados pessoais → salvar → visualizar abas de contrato, financeiro, treinos, avaliações, evolução e comunicação. O status do aluno é ligado à situação contratual e pode ser ativo, bloqueado, inativo ou suspenso. A ficha também pode registrar responsável financeiro, contato, origem, VIP, notas e documentos. A remoção/restauração de aluno deve ser reversível e auditável.

### Avaliação física

O fluxo cria a avaliação no perfil, escolhe tipo(s), data, avaliador e medidas, salva no histórico e permite comparar avaliações. Tipos documentados: anamnese, composição corporal, postura, perímetro, VO₂/teste físico/pressão, flexibilidade, nível, PAR-Q e imagens. A tela Spartan deve manter medidas com unidades claras, avisar que os cálculos são referências de acompanhamento e evitar diagnóstico médico.

### Contratos dos alunos

Fluxo: definir descrição, duração e valores → selecionar modalidade → configurar regra de acesso (padrão, sessões semanais ou pacote) → definir vigência e regras → vender ao aluno → registrar recebíveis → renovar, suspender ou encerrar. Mudanças de contrato podem afetar agenda e acesso, portanto o sistema próprio deve mostrar confirmação e histórico antes de atualizar cadastros.

### CRM

Separar Lead, Cliente e Oportunidade. Um lead pode avançar por etapas de prospecção; atividades têm responsável, prazo e situação. Automação de mensagens, pesquisas e recompensas só podem disparar mensagens externas se forem posteriormente configuradas com consentimento e provedor.

### Agenda

Criar grade com modalidade, nome, instrutor(es), local, cor, dias, horários e limite de vagas. Visualizações de dia, semana, mês e lista, com filtros por instrutor, local, cliente e modalidade. A lista permite acompanhar presença, falta, cancelamento e participantes. A primeira versão Spartan deve registrar a movimentação e impedir excesso de vagas; aplicativo de reservas e ClassPass permanecem excluídos.

### Financeiro local

Manter conceitos separados: vendas (valor vendido), contas a receber (valor faturado) e receitas (valor efetivamente recebido). Permitir registrar pagamento integral ou parcial, método e data, caixa, entradas, saídas, transferências e despesas. O protótipo não processa cartão/PIX, não integra banco, não emite nota fiscal e não usa Next Fit Pay.

### Estoque

Cadastrar produto com descrição, categorias, custo, preço, quantidade e mínimo; executar entrada ou saída com quantidade, data e motivo; preservar histórico e alertar saldo baixo. Sem cadastro/integração de fornecedor, conforme exclusão.

### Treinos e exercícios

Exercício: nome, grupo, intensidade, equipamento/código, instruções, nome impresso e URL de imagem/vídeo. Treino: aluno, nome, tipo, frequência, nível, responsável, situação, próxima sessão e exercícios com séries, repetições, carga, descanso e mídia. Registrar PSE de 0 a 10 e feedback do aluno. Sessões avançadas podem evoluir para circuito, técnicas e exercícios aeróbicos.

### Acesso físico

Mostrar dispositivo, estado e histórico de autorização/negação; manter regras explícitas e simulador. A integração real requer documentação e SDK do fabricante, teste em ambiente separado e autorização da academia. Não ler biometria nem escrever configurações na catraca durante o desenvolvimento.

## Evidência oficial consultada

- [Catálogo da base de conhecimento](https://ajuda.nextfit.com.br/support/solutions)
- [Cadastro do cliente](https://ajuda.nextfit.com.br/support/solutions/articles/69000554077-como-cadastrar-um-aluno-cliente-geral-)
- [Avaliações físicas](https://ajuda.nextfit.com.br/support/solutions/articles/69000554926-como-criar-uma-avaliacao-fisica-geral-)
- [Dashboard operacional](https://ajuda.nextfit.com.br/support/solutions/articles/69000860148-como-analisar-o-dashboard-operacional-)
- [Criação de contratos](https://ajuda.nextfit.com.br/support/solutions/articles/69000813031-como-criar-um-contrato-geral-)
- [CRM](https://ajuda.nextfit.com.br/support/solutions/articles/69000850977-como-configurar-e-utilizar-o-crm-completo-geral-)
- [Grade de horários](https://ajuda.nextfit.com.br/support/solutions/articles/69000555084-como-criar-uma-grade-de-hor%C3%A1rios-de-contrato-geral-)
- [Financeiro](https://ajuda.nextfit.com.br/support/solutions/articles/69000554859-como-configurar-e-utilizar-o-financeiro-completo-geral-)
- [Estoque](https://ajuda.nextfit.com.br/support/solutions/articles/69000554947-como-utilizar-o-m%C3%B3dulo-de-estoque-)
- [Prescrição de treino](https://ajuda.nextfit.com.br/support/solutions/articles/69000556290-como-criar-um-treino-para-o-aluno-geral-)
- [Cadastro de exercícios](https://ajuda.nextfit.com.br/support/solutions/articles/69000826381-como-cadastrar-um-novo-exerc%C3%ADcio-)
- [PSE do treino](https://ajuda.nextfit.com.br/support/solutions/articles/69000817019-como-avaliar-a-percepcao-de-esforco-do-treino-pse-)
- [Mídia nos exercícios](https://ajuda.nextfit.com.br/support/solutions/articles/69000560860-como-cadastrar-v%C3%ADdeo-ou-imagem-no-exerc%C3%ADcio-)
- [Usuários de equipe](https://ajuda.nextfit.com.br/support/solutions/articles/69000553805-como-criar-um-usu%C3%A1rio-para-o-colaborador-administrador-secret%C3%A1ria-e-instrutor-)
- [Controle de acesso e leitores](https://ajuda.nextfit.com.br/support/solutions/articles/69000825927-controle-de-acesso)
- [Diferença entre venda, faturamento e receita](https://ajuda.nextfit.com.br/support/solutions/articles/69000560645-qual-a-diferenca-entre-contas-a-receber-faturado-vendas-vendido-e-receitas-efetivado-)

## Limites da análise

O catálogo é público e agrega artigos, vídeos e imagens atualizáveis pelo fornecedor. A leitura desta referência descreve os fluxos encontrados e orienta a implementação; não significa que todas as páginas de suporte, vídeos incorporados, artigos de diagnóstico por fabricante e integrações comerciais foram reproduzidos. As telas e regras do Spartan devem ser validadas com a academia antes de uso em produção.

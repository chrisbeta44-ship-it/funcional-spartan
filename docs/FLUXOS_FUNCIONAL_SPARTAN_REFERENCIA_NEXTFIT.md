# Referência funcional e fluxo de eventos — Funcional Spartan

Documento de domínio baseado no material enviado pelo proprietário. É um insumo de modelagem, não uma ordem para recriar tabelas. Antes de qualquer migration, mapear os conceitos para as tabelas e funções reais do Supabase atual.

## Premissas
- Projeto atual: site estático HTML/CSS/JavaScript, com Supabase e rotas em diretórios.
- Já existem alunos, assinaturas, pagamentos, presenças, aulas, avaliações e treinos.
- Não criar estruturas conceituais como tenants, users, student_profiles, subscriptions, invoices ou payments cegamente; mapear equivalentes reais.
- Supabase Auth gerencia senhas; não armazenar senha em tabela própria.
- Considerar fuso horário da academia, configurado em America/Sao_Paulo após confirmar o setting real.

## 1. Unidade e configurações da academia
Configurações de domínio: nome e dados legais, fuso horário, dias de tolerância, regra de ocultar treino de aluno bloqueado, canais de comunicação e políticas de contrato. Reutilizar tabelas de configuração existentes. Criar novos campos apenas quando a auditoria demonstrar ausência.

## 2. Pessoas, usuários e perfis
Separar identidade/autenticação dos vínculos e papéis: perfil de conta, dados de aluno, função de funcionário, vínculo de usuário com aluno e anamnese. Papéis conceituais: administrador, recepção, professor, avaliador e aluno. Não usar um único status para representar cadastro, financeiro, contrato e acesso.

## 3. Cadastro do aluno
1. Visitante envia dados.
2. Validar campos, CPF e duplicidades.
3. Criar conta Auth pelo fluxo seguro existente.
4. Criar solicitação pendente.
5. Admin consulta em Alunos/Oportunidades.
6. Admin aprova ou recusa; registrar autor, data, motivo e histórico.
7. Na aprovação, associar conta ao perfil de aluno e liberar somente os módulos autorizados.
8. Não criar contrato nem marcar pagamento como recebido apenas pela aprovação.
9. Registrar origem do lead, consentimentos separados e versão dos termos.

## 4. Planos, contratos, cobranças e pagamentos
Separar conceitos: Plano = catálogo/preço/duração; Contrato/assinatura = adesão e vigência; Cobrança = obrigação com valor e vencimento; Pagamento = dinheiro efetivamente confirmado.

### Venda e pagamento manual
1. Selecionar aluno.
2. Selecionar plano/contrato.
3. Definir início, preço, descontos autorizados e condições.
4. Criar contrato/assinatura e cobrança/título.
5. Para dinheiro ou PIX manual, recepção confere e confirma a baixa.
6. Gravar pagamento vinculado à cobrança, método, operador, origem e horário.
7. Em operação transacional no backend, atualizar cobrança, saldo, vigência, estado financeiro e caixa.
8. Gerar comprovante e evento pagamento_confirmado.
Uma cobrança criada não é um pagamento. PIX manual não deve ser considerado confirmado só por gerar QR/código.

### PIX, cartão ou boleto integrado
1. Criar cobrança no provedor e guardar o ID externo.
2. Receber webhook autenticado.
3. Validar valor, moeda, beneficiário, referência e estado.
4. Aplicar idempotência para evitar pagamento duplicado.
5. Gravar recebimento e atualizar cobrança/contrato/caixa atomicamente.
6. Registrar log do webhook e resultado.
Não confiar em redirecionamento visual do navegador como confirmação.

### Renovação
- Mostrar vigência atual e projeção da próxima validade antes de confirmar.
- Renovação antecipada deve continuar após a vigência atual por padrão.
- Renovação após expiração segue política configurável: reiniciar no pagamento ou recuperar período. Não presumir a escolha do proprietário.
- Tratar fim de mês e anos bissextos.
- Criar cobrança e período/contrato conforme modelo existente.
- Somente pagamento confirmado satisfaz obrigação financeira.
- Estorno posterior preserva o histórico e reavalia elegibilidade de acesso.

### Estados separados
- Conta: habilitada/bloqueada.
- Cadastro: pendente/aprovado/recusado.
- Contrato: ativo/vencido/pausado/cancelado.
- Cobrança: aberta/parcial/paga/vencida/cancelada.
- Pagamento: confirmado/estornado/falhou.
- Acesso: permitido/bloqueado, com motivo.

## 5. Rotina diária de vencimento e bloqueio
1. Rodar tarefa no fuso da academia.
2. Encontrar cobranças abertas que vencem em N dias.
3. Enfileirar lembretes conforme templates e preferências.
4. Marcar cobranças vencidas após o vencimento.
5. Aplicar dias de tolerância configurados.
6. Durante tolerância, permitir ou negar conforme política explícita.
7. Após tolerância, atualizar situação financeira e elegibilidade.
8. Criar mensagem de cobrança e log.
9. Evitar duplicidade de processamento e mensagens.

## 6. Controle de acesso e catraca — preparação
Conceitos: ponto de acesso, tentativa, direção, resultado e motivo (liberado, matrícula expirada, sem contrato, cadastro inativo, bloqueio manual, fora de horário, limite de uso).
Fluxo: identificar aluno; backend avalia elegibilidade; validar conta, aprovação, contrato, pagamento, datas, horários e bloqueios; retornar decisão/motivo; gravar log; somente então comandar dispositivo local autorizado. Não implementar hardware nesta fase sem escopo aprovado. Reutilizar a mesma regra central para portal e futura catraca.

## 7. Treinos
1. Professor abre aluno > Treinos.
2. Cria ficha com nome, objetivo, nível, frequência, responsável e observações.
3. Adiciona sessões A/B/C.
4. Adiciona exercícios e parâmetros: repetições, minutos, segundos ou livre; séries, carga, duração, descanso e agrupamentos.
5. Define validade por data ou quantidade de sessões.
6. Salva rascunho, programa ou publica.
7. Ao ativar, aplica a regra de exclusividade da ficha vigente.
8. App consulta a ficha vigente de aluno autorizado.
9. Aluno inicia e conclui sessão.
10. Registrar execução e histórico para o professor.
Preservar fichas anteriores e logs.

## 8. Comunicação
Eventos: cadastro_recebido, cadastro_aprovado, contrato_criado, vencimento_proximo, fatura_vencida, pagamento_confirmado, treino_liberado, aniversario e aula_alterada.
Canais: push/app (token, deep link e status informado pelo provedor), WhatsApp (API/provedor para automação; wa.me apenas abre conversa), e-mail (provedor) e mensagem interna no portal.
Registrar destinatário, canal, evento, modelo/conteúdo, status, IDs externos, timestamps e falhas. Respeitar consentimento e preferências por canal. Consentimento operacional não equivale a marketing.

## 9. Dashboard — fontes de verdade
- Entradas do dia: presenças/access logs existentes.
- Aniversariantes: data de nascimento.
- Próximos vencimentos: contratos/cobranças.
- Inadimplência: cobrança vencida + tolerância.
- Recebimentos: pagamentos confirmados.
- Caixa: movimentos efetivos, se houver caixa controlado.
- Alunos sem frequência: último registro de presença.
- Oportunidades: cadastros/leads pendentes.
Não somar cobranças pendentes como dinheiro recebido.

## 10. Princípio de integração
Escritas que alteram financeiro, vigência, situação do aluno e caixa devem ser transacionais no backend (RPC transacional ou função segura equivalente), idempotentes e auditáveis. Não executar múltiplas escritas independentes no frontend para uma única operação de negócio.

## 11. Procedimento de implementação
Para cada fluxo, documentar: botão/tela; dados de entrada; validação; tabela/função existente; alterações; eventos disparados; destino seguinte; permissões; erros; testes. Identificar o que já está pronto, o que está parcial e o que falta. Propor migrations mínimas e aditivas, nunca recriação do banco.
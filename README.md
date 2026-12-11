# Spartan Gym — protótipo local

Painel de academia com visual escuro preto/laranja, marca Spartan, navegação simples e ações demonstrativas com persistência no navegador.

## Abrir

Sirva a própria pasta do projeto por HTTP para que `/`, `/admin/` e os arquivos compartilhados usem a mesma origem. A página pública (`index.html`) é a entrada do Spartan Gym; o painel (`admin/index.html`) importa `styles.css`, `app.js`, `domain.js`, `services/` e `data/` da raiz deste mesmo projeto. O login principal usa o Supabase existente `funcional-spartan`, e o painel mantém o modo local de demonstração. Não abra os arquivos com duplo clique.

## Verificações locais

Com Node.js instalado, execute `node --check app.js` e `node --test tests/core.test.js` na pasta do projeto. Os testes cobrem adaptadores locais, mapeamentos remotos com dados simulados, ausência de gravação no repositório, Auth e integridade dos scripts/biblioteca. Eles não autenticam no Supabase, não acessam produção e não substituem uma validação visual de ponta a ponta.

## Cadastro de teste

O primeiro acesso carrega um cadastro de teste baseado no perfil do proprietário que foi solicitado para validar o protótipo. Ele pode ser editado, e as mudanças atualizam a tabela, resumo do dashboard e gráficos locais. O perfil permanece neste computador/navegador. Para descartar as alterações e começar de novo, use **Configurações → Restaurar dados de teste**.

A cópia local contém dados pessoais de teste do proprietário em `data/seed-profile.js`. Esse arquivo é ignorado pelo Git. O preview usa `data/seed-profile.public.js`, sem aluno ou conta pré-preenchidos; o servidor `node scripts/serve.js` injeta o perfil pessoal somente ao servir `/admin/` localmente. Não adicione nem publique o arquivo local. Não inclui fotografia, digitais nem template biométrico.

## Funcionalidades locais

- Cadastro, pesquisa, edição e visualização de alunos.
- Login remoto do Supabase Auth existente com consulta às tabelas permitidas pela RLS; o site não cria usuário, não troca senha e não usa `service_role`.
- Modo local com PBKDF2 continua disponível como demonstração isolada no navegador. Contas locais não se sincronizam com Supabase.
- O modo Supabase desabilita gravações do Spartan Gym. A conexão usa apenas leituras e a verificação administrativa RPC existente até a aprovação do plano de políticas/migração.
- A modalidade pode ser trocada entre `gym_*` e as tabelas Funcional sem copiar registros entre elas. CRM, estoque, administrativo e configurações sem mapeamento remoto ficam identificados como pendentes.
- Os adaptadores de armazenamento, autenticação, cliente e repositório estão em `services/`; detalhes e plano de mudanças pendentes estão em [docs/integration-preparation.md](docs/integration-preparation.md).
- Identificadores das unidades e verificações de autorização com negação por padrão estão em `data/units.js` e `services/authorization.js`. São preparação local e não substituem as políticas RLS do servidor.
- Menu lateral por áreas, com painéis, clientes, CRM, agenda, financeiro, estoque, treinos, exercícios e opções administrativas.
- Cadastro de leads, planos, vendas, despesas, aulas, produtos, cupons, fichas de treino e exercícios.
- Catálogo local iniciado com 225 exercícios da planilha fornecida, incluindo categoria/grupo muscular e intensidade. Os campos de GIF/vídeo e instruções podem ser preenchidos; a biblioteca também aceita importação CSV com nome, categoria, grupo, intensidade, equipamento, instruções e URL de mídia.
- Estoque com cadastro de produtos, saldo mínimo e movimentações de entrada/saída; o sistema impede saída acima do saldo disponível.
- Alertas locais para mensalidades vencidas, contratos vencendo em até sete dias e estoque no mínimo.
- Mensalidade registrada no financeiro. Ao marcar como **Pago**, a opção de renovação estende a validade do plano pelo número de meses escolhido; cobranças pendentes não renovam o contrato. O Spartan Gym não processa pagamento.
- Exportação de alunos e lançamentos para CSV compatível com Excel.
- Dashboard e gráficos calculados dos registros deste navegador.
- Check-in simulado com justificativa de autorização/negação baseada em status e validade do plano. **Não comanda a catraca real.**
- Histórico de check-ins e filtro por status.
- Formulário de importação para CSV com prévia e confirmação; planilhas XLS/XLSX ficam para a etapa seguinte quando definirmos o mapeamento de colunas.

## Acesso ao Next Fit e à catraca

O protótipo não conecta nem envia comandos ao Next Fit ou à catraca. O módulo de acesso continua sendo um simulador local. O aplicativo do aluno poderá ser planejado sobre a biblioteca e os dados do Spartan quando a área administrativa e o backend estiverem definidos; este projeto ainda não contém um app Android.

## Acesso administrativo

No modo padrão, use uma conta já existente no Supabase Auth. A aplicação valida a permissão administrativa pela função existente e aplica RLS nas consultas. Para demonstração isolada, alterne para o modo local e crie/use a conta armazenada neste navegador. O modo local não protege um site público.

## Referência dos fluxos

O mapa das áreas consultadas na base de ajuda oficial e os critérios de inclusão/exclusão estão em [docs/nextfit-help-center-analysis.md](docs/nextfit-help-center-analysis.md). Nesta etapa foram ampliados o cadastro de alunos, funil CRM com oportunidades e tarefas, filtros da agenda, campos de prescrição/avaliação, mídia de vídeo/GIF nos exercícios e recebimento parcial manual. Pagamentos online, conexão com catraca, app do aluno, app gestor e mensagens automatizadas continuam fora da versão local.

## Ferramentas consideradas para desenvolver o Spartan Gym

| Ferramenta | Uso no projeto | Decisão |
|---|---|---|
| [Git](https://github.com/git/git) | Histórico de alterações, branches e recuperação do código. | Usar no desenvolvimento; não é dependência do sistema publicado. |
| [VS Code](https://github.com/microsoft/vscode) | Editor opcional para abrir e alterar os arquivos do projeto. | Útil, mas o Codex também pode trabalhar diretamente nos arquivos. O repositório Code-OSS usa MIT; a distribuição Microsoft do VS Code tem componentes próprios. |
| [Playwright](https://github.com/microsoft/playwright) | Automatizar fluxos no navegador e verificar formulários, navegação, tabelas, exportação e layout responsivo. | Prioridade para testes automatizados quando o projeto passar à estrutura de aplicação. Licença Apache-2.0. |
| [DBeaver Community](https://github.com/dbeaver/dbeaver) | Consultar PostgreSQL/Supabase por interface SQL. | Opcional; pode ajudar a inspecionar o banco. Usar acesso somente leitura quando a tarefa for apenas conferir dados. Licença Apache-2.0. |
| [Penpot](https://github.com/penpot/penpot) | Criar protótipos e organizar componentes/tokens visuais. | Opcional; a referência visual já fornecida permite continuar a implementação sem instalar ou hospedar Penpot. Licença MPL-2.0; auto-hospedagem requer infraestrutura. |
| [Craft Anything](https://github.com/storytold/craft-anything) | Estudar um software autorizado e produzir evidências sobre seus fluxos. | Opcional e em fase alpha; exige ambiente/agente compatível. Não é necessário para as telas Spartan descritas nas referências. Licença MIT ou Apache-2.0, conforme a opção indicada pelo projeto. |
| [Ghidra](https://github.com/NationalSecurityAgency/ghidra) | Analisar executáveis nativos autorizados. | Não necessário para o painel web atual; considerar apenas em uma investigação técnica futura de binário próprio/autorizado. Licença Apache-2.0. |
| [JADX](https://github.com/skylot/jadx) | Inspecionar APKs/DEX Android autorizados. | Não necessário agora; considerar se houver um APK próprio/autorizado a analisar. Licença Apache-2.0. |

### Complementos que podem ser úteis depois

- [Supabase CLI](https://github.com/supabase/cli): útil depois de aprovar o desenho de schema e políticas para versionar migrações e validar em desenvolvimento. Nenhuma migração foi criada ou aplicada.
- [ILSpy](https://github.com/icsharpcode/ILSpy): útil para examinar assemblies .NET, caso a investigação autorizada da catraca Tupã/Proveu precise analisar DLLs .NET. O dossiê menciona componentes desse tipo; primeiro precisamos confirmar que os arquivos estão disponíveis e que temos autorização para analisá-los. MIT.

Nenhuma dessas ferramentas foi instalada nesta etapa; registrar uma ferramenta no repertório não a torna dependência do produto. Para manter o custo baixo, começaremos com código local, Git e as ferramentas já disponíveis. “Grátis e ilimitado” não pode ser garantido para hospedagem e dados: por exemplo, o plano gratuito do Supabase tem cotas de banco, armazenamento e tráfego e pode pausar projetos inativos. Se quisermos evitar cobrança de provedor, podemos estudar auto-hospedagem, que ainda exige servidor, rede, energia, backups e manutenção.

## Referência de acesso físico

O dossiê descreve uma Tupã CP2/Proveu, com controlador local separado do painel Web. A tela Spartan mostra estado de conexão e simulador. Nenhuma conexão à rede, comando de giro, template biométrico ou configuração real é feita por este protótipo. Validar SDK, protocolo, códigos de retorno, latência e giro físico em ambiente isolado antes de qualquer integração.

## Página pública e rotas locais

A página pública da Academia Spartan fica em `/`. O painel administrativo Gym fica em `/admin/`; `/admin/gym/` redireciona para esse mesmo painel. O link **Ver site oficial** sempre abre a raiz do servidor/site e nunca aponta para uma pasta. `/admin/funcional/` e `/cadastro/` levam aos fluxos já publicados do Funcional Spartan, em outro domínio e com a autenticação própria dele. `/aluno/` continua sendo uma página de entrada provisória com o acesso atual do Funcional; o portal de aluno da Academia ainda depende de backend seguro. `/funcional/` apresenta a modalidade e os acessos existentes. As rotas internas são mantidas no mesmo domínio do preview sempre que pertencem ao Spartan Gym.

O arquivo `_redirects` define os aliases e bloqueia o acesso web a documentos internos, scripts de desenvolvimento, testes, README, arquivos `.env` e ao perfil privado local. `404.html` substitui o fallback incorreto para a home em caminhos desconhecidos. O preview de Cloudflare Pages não inicializa Supabase porque o projeto configurado é o banco real; login remoto e dados ficam desabilitados até haver autorização e ambiente seguro de teste.

Sirva a pasta do projeto por HTTP (não abra com duplo clique, pois as rotas usam caminhos absolutos): na pasta `outputs/spartan-gym`, execute `node scripts/serve.js`. Acesse `http://127.0.0.1:8765/` e `http://127.0.0.1:8765/admin/`. Para trocar a porta, defina a variável `PORT` antes de iniciar. O servidor é local e não publica o projeto na internet.

Os quatro valores exibidos na página pública são somente os valores de referência do pacote visual enviado; a Academia ainda precisa confirmá-los antes de qualquer publicação oficial. WhatsApp, endereço, mapa e Instagram permanecem desativados até a confirmação dos dados oficiais. Para configurar o contato, edite `data/public-site.js`. A galeria aguarda fotos reais autorizadas da academia; a imagem do hero é conceitual e não representa a estrutura real.



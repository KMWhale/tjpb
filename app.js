

// =========================================================
// DATA: STUDY TRACK (30 PRIORITY TOPICS ACROSS 10 DOMAINS)
// =========================================================
const STUDY_TOPICS = [
  {
    id: `arq-1`,
    domain: `Arquitetura & System Design`,
    priority: `alta`,
    title: `Clean Architecture & Arquitetura Hexagonal (Ports & Adapters)`,
    fgvFocus: `FGV cobra isolamento do domínio em relação a frameworks (Spring, bancos, mensageria) e inversão de dependência.`,
    summary: `Separa regras de negócio puras (Entities / Use Cases) da infraestrutura externa (Controllers, Repositórios JPA, Clientes MNI). Interfaces (Ports) ficam no núcleo; implementações (Adapters) ficam na borda e apontam para dentro.`,
    code: `// Port (Domínio) <- Adapter (Infraestrutura)\ninterface ProcessoRepositoryPort { Processo buscarPorNup(String nup); }\n@Repository class JpaProcessoAdapter implements ProcessoRepositoryPort { ... }`,
    checklist: [`Diferenciar Ports de entrada (UseCase) e saída (Repository/Gateway)`, `Regra da dependência: camadas internas nunca importam JPA ou Web`]
  },
  {
    id: `arq-2`,
    domain: `Arquitetura & System Design`,
    priority: `alta`,
    title: `Microsserviços: Saga Pattern, Outbox Pattern & Idempotência`,
    fgvFocus: `Questões de cenário sobre consistência eventual entre serviços judiciais sem usar 2PC (Two-Phase Commit).`,
    summary: `Em microsserviços distribuídos, transações locais usam o padrão Outbox (grava evento na mesma transação do banco e publica via relay/CDC no Kafka) combinado com Saga (Coreografia por eventos ou Orquestração por coordenador) e chaves de idempotência para evitar processamento duplicado.`,
    code: `BEGIN TX;\n  INSERT INTO intimacao (...);\n  INSERT INTO outbox_events (id, payload, status) VALUES (...,'PENDING');\nCOMMIT; -- Garante atomicidade banco + evento`,
    checklist: [`Distinguir Saga Coreografada vs Orquestrada`, `Entender por que 2PC degrada disponibilidade`, `Aplicar Idempotency-Key em APIs de peticionamento`]
  },
  {
    id: `arq-3`,
    domain: `Arquitetura & System Design`,
    priority: `alta`,
    title: `Resiliência: Circuit Breaker, Retry com Backoff, Rate Limit & CQRS`,
    fgvFocus: `Muito cobrado tanto na objetiva quanto no Estudo de Caso de 30 linhas para mitigar falhas em cascata.`,
    summary: `Circuit Breaker (Closed -> Open -> Half-Open) evita sobrecarregar serviços degradados (ex.: integração externa CNJ). Retry deve usar Exponential Backoff + Jitter e apenas para operações idempotentes. CQRS separa modelos de leitura (otimizados/indexados) dos modelos de escrita.`,
    code: `Estado CLOSED -> falhas > threshold -> OPEN (fail-fast)\nApós timeout -> HALF-OPEN (testa N requisições) -> CLOSED ou OPEN`,
    checklist: [`Saber os 3 estados do Circuit Breaker`, `Quando NÃO usar Retry (erros 4xx ou escrita não idempotente)`, `Diferenciar Rate Limiting vs Throttling vs Bulkhead`]
  },
  {
    id: `arq-4`,
    domain: `Arquitetura & System Design`,
    priority: `media`,
    title: `Teorema CAP, PACELC, Cache Distribuído & API Gateway`,
    fgvFocus: `FGV compara trade-offs entre Consistência (CP) e Disponibilidade (AP) sob particionamento de rede.`,
    summary: `Em partição de rede (P), sistemas distribuídos escolhem entre Consistência (C) ou Disponibilidade (A). Cache-Aside reduz carga no banco relacional, mas exige estratégia de invalidação (TTL ou write-through) para dados processuais sensíveis.`,
    code: `Cache-Aside: 1) Lê Redis -> Miss -> 2) Lê PostgreSQL -> 3) Popula Redis com TTL`,
    checklist: [`Interpretar CP vs AP em sistemas judiciais`, `Estratégias Cache-Aside vs Write-Through`, `Funções do API Gateway: Auth, Rate Limit, Roteamento`]
  },
  {
    id: `java-1`,
    domain: `Java & Spring Boot`,
    priority: `alta`,
    title: `Spring Data JPA: Problema N+1, FetchType, Projections & Locking`,
    fgvFocus: `Clássico de FGV: identificar gargalo N+1 em associações @OneToMany e escolher JOIN FETCH ou @EntityGraph.`,
    summary: `Carregar N entidades e acessar coleções LAZY em loop dispara 1 + N queries. Soluções: JOIN FETCH em JPQL, @EntityGraph, ou DTO Projections para consultas somente leitura. Para concorrência em movimentação processual, usar @Version (Lock Otimista) ou LockModeType.PESSIMISTIC_WRITE.`,
    code: `@Query("SELECT p FROM Processo p JOIN FETCH p.partes WHERE p.comarca = :c")\nList<Processo> listarComPartes(@Param("c") String comarca);`,
    checklist: [`FetchType padrão: @OneToMany é LAZY, @ManyToOne é EAGER`, `Lock Otimista (@Version -> OptimisticLockException) vs Pessimista`]
  },
  {
    id: `java-2`,
    domain: `Java & Spring Boot`,
    priority: `alta`,
    title: `Transações (@Transactional), Propagação, Rollback & Proxies AOP`,
    fgvFocus: `Pegadinha clássica: chamada interna na mesma classe (this.metodo()) ignora o proxy @Transactional!`,
    summary: `O Spring usa proxies dinâmicos (AOP). Chamadas self-invocation dentro do mesmo bean não passam pelo proxy. Por padrão, @Transactional faz rollback apenas em RuntimeException e Error (não em Checked Exceptions, salvo rollbackFor = Exception.class).`,
    code: `@Transactional(rollbackFor = NegocioException.class, propagation = Propagation.REQUIRES_NEW)\npublic void registrarMovimento() { ... }`,
    checklist: [`Self-invocation bypassa @Transactional`, `Checked exceptions NÃO dão rollback por padrão`, `Propagation: REQUIRED vs REQUIRES_NEW`]
  },
  {
    id: `java-3`,
    domain: `Java & Spring Boot`,
    priority: `alta`,
    title: `Java Moderno (17/21): Records, Sealed Classes, Streams & Virtual Threads`,
    fgvFocus: `FGV testa imutabilidade de Records, comportamento lazy de Streams e concorrência com Virtual Threads.`,
    summary: `Java 17/21 trouxe Records (DTOs imutáveis), Sealed Classes (hierarquia fechada de tipos), Pattern Matching e Virtual Threads (Projeto Loom, Java 21 — threads leves gerenciadas pela JVM para I/O bloqueante de alta escalabilidade sem complexidade reativa).`,
    code: `public sealed interface AtoProcessual permits Sentenca, Despacho {}\npublic record ProcessoDTO(String numero, String classe) {}`,
    checklist: [`Streams: operações intermediárias são lazy até operação terminal`, `Virtual Threads escalam I/O-bound, não CPU-bound`]
  },
  {
    id: `java-4`,
    domain: `Java & Spring Boot`,
    priority: `media`,
    title: `Spring Security 6, OAuth2 / OIDC, JWT & Bean Validation`,
    fgvFocus: `Diferença entre Autenticação (401) e Autorização (403), estateless JWT e validação de entrada.`,
    summary: `APIs REST Spring Security usam SecurityFilterChain com SessionCreationPolicy.STATELESS e validação de assinatura JWT (JWK Set do Keycloak/PDPJ-Br). @PreAuthorize protege métodos por role/scope. Bean Validation (@Valid, @NotBlank) protege contra payloads inválidos antes da regra de negócio.`,
    code: `http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));`,
    checklist: [`HTTP 401 Unauthorized (não autenticado) vs 403 Forbidden (sem permissão)`, `Fluxo Authorization Code + PKCE`]
  },
  {
    id: `flut-1`,
    domain: `Flutter & Mobile`,
    priority: `alta`,
    title: `Ciclo de Vida, Árvores (Widget, Element, RenderObject) e Keys`,
    fgvFocus: `FGV cobra quando usar Key (ValueKey, ObjectKey, UniqueKey) e o ciclo initState / didUpdateWidget / dispose.`,
    summary: `Widgets são descrições imutáveis de UI; Elements gerenciam o ciclo de vida e a reconciliação; RenderObjects fazem layout e pintura. Ao reordenar ou remover itens de listas dinâmicas de StatefulWidgets, o uso de Keys preserva o State correto vinculado ao Element.`,
    code: `ListView.builder(\n  itemBuilder: (ctx, i) => ProcessoCard(key: ValueKey(itens[i].id), item: itens[i])\n)`,
    checklist: [`Ordem do ciclo: createState -> initState -> didChangeDependencies -> build -> dispose`, `Por que const constructors otimizam rebuilds`]
  },
  {
    id: `flut-2`,
    domain: `Flutter & Mobile`,
    priority: `alta`,
    title: `Gerência de Estado: BLoC / Cubit, Riverpod & Provider`,
    fgvFocus: `Separação entre camada de apresentação e lógica de negócio com Streams e estados imutáveis.`,
    summary: `No padrão BLoC, a UI dispara Events (ou métodos no Cubit), o BLoC processa regras via repositórios e emite novos States imutáveis via Stream. BlocBuilder reconstrói a árvore; BlocListener executa efeitos colaterais (Snackbar, Navegação) sem reconstruir UI.`,
    code: `BlocConsumer<ProcessoBloc, ProcessoState>(\n  listener: (ctx, state) { if (state is ErroState) showSnack(state.msg); },\n  builder: (ctx, state) => ...,\n)`,
    checklist: [`Diferenciar BlocBuilder vs BlocListener vs BlocConsumer`, `Imutabilidade de States (Equatable)`]
  },
  {
    id: `flut-3`,
    domain: `Flutter & Mobile`,
    priority: `media`,
    title: `Assincronismo em Dart: Future, Stream, Event Loop & Isolates`,
    fgvFocus: `Como evitar travamento da UI thread (jank a 60/120 fps) em parsing de grandes JSONs ou PDFs.`,
    summary: `Dart é single-threaded com Event Loop (Microtask Queue tem prioridade sobre Event Queue). Tarefas I/O-bound usam async/await; tarefas CPU-bound pesadas (ex.: criptografia, parse de grande volume processual) devem rodar em Isolates separados via Isolate.run() ou compute(), pois Isolates não compartilham memória.`,
    code: `final dados = await Isolate.run(() => jsonDecode(payloadGigante));`,
    checklist: [`Microtask Queue executa antes da Event Queue`, `Isolates comunicam-se apenas via SendPort/ReceivePort (sem memória compartilhada)`]
  },
  {
    id: `sql-1`,
    domain: `Bancos de Dados & SQL`,
    priority: `alta`,
    title: `Índices (B-Tree, Hash, GIN), Plano de Execução (EXPLAIN ANALYZE)`,
    fgvFocus: `Questões práticas sobre quando um índice composto é usado (regra da coluna mais à esquerda) e SARGABILITY.`,
    summary: `Índice B-Tree composto (comarca_id, data_distribuicao) atende filtros por comarca_id ou (comarca_id + data), mas não apenas por data isolada. Funções na coluna indexada (WHERE UPPER(nome) = 'X') invalidam o índice B-Tree comum (non-SARGable), exigindo índice funcional.`,
    code: `CREATE INDEX idx_proc_comarca_data ON processos (comarca_id, data_distribuicao DESC);\nEXPLAIN (ANALYZE, BUFFERS) SELECT * FROM processos WHERE comarca_id = 12;`,
    checklist: [`Entender Seq Scan vs Index Scan vs Index Only Scan`, `GIN para colunas JSONB e busca textual (Full-Text Search)`]
  },
  {
    id: `sql-2`,
    domain: `Bancos de Dados & SQL`,
    priority: `alta`,
    title: `SQL Avançado: Window Functions, CTEs & Agregações`,
    fgvFocus: `FGV adora queries com ROW_NUMBER(), RANK(), DENSE_RANK(), LAG(), LEAD() e PARTITION BY.`,
    summary: `Window Functions calculam valores sobre uma janela de linhas relacionada à linha atual SEM colapsar as linhas como faz o GROUP BY. ROW_NUMBER atribui sequência única; RANK pula empates (1,1,3); DENSE_RANK não pula (1,1,2).`,
    code: `SELECT processo_id, movimento_dt,\n       ROW_NUMBER() OVER (PARTITION BY processo_id ORDER BY movimento_dt DESC) AS rn\nFROM movimentacoes;`,
    checklist: [`Diferença entre WHERE (antes do agrupamento) e HAVING (após GROUP BY)`, `Sintaxe de CTE (WITH ... AS)`]
  },
  {
    id: `sql-3`,
    domain: `Bancos de Dados & SQL`,
    priority: `alta`,
    title: `ACID, MVCC (PostgreSQL) e Níveis de Isolamento SQL`,
    fgvFocus: `Anomalias de concorrência: Dirty Read, Non-Repeatable Read e Phantom Read vs Níveis de Isolamento.`,
    summary: `PostgreSQL implementa MVCC (leitores não bloqueiam escritores e escritores não bloqueiam leitores). Read Committed (padrão PG) evita Dirty Read; Repeatable Read evita Non-Repeatable Read (e no PG também evita Phantom Read via Snapshot Isolation); Serializable garante equivalência serial.`,
    code: `Níveis ANSI: Read Uncommitted -> Read Committed -> Repeatable Read -> Serializable`,
    checklist: [`Associar cada anomalia ao nível que a previne`, `Entender impacto de VACUUM / autovacuum no MVCC do PostgreSQL`]
  },
  {
    id: `sql-4`,
    domain: `Bancos de Dados & SQL`,
    priority: `media`,
    title: `Normalização (1FN–BCNF), Modelagem Dimensional & NoSQL`,
    fgvFocus: `Identificar violações de 2FN (dependência parcial) e 3FN (dependência transitiva), além de uso de JSONB/Redis.`,
    summary: `1FN: valores atômicos sem grupos repetidos; 2FN: sem dependência parcial de chave composta; 3FN: nenhum atributo não-chave depende transitivamente de outro atributo não-chave. NoSQL entra para cache (Redis), busca textual (Elasticsearch/OpenSearch) e documentos semiestruturados.`,
    code: `3FN violada: Processo(id, comarca_id, nome_comarca) -> nome_comarca depende de comarca_id`,
    checklist: [`Diferenciar 2FN vs 3FN`, `Quando desnormalizar intencionalmente para leitura`]
  },
  {
    id: `dev-1`,
    domain: `DevOps & Segurança`,
    priority: `alta`,
    title: `Docker: Multi-Stage Builds, Layers, Segurança & Compose`,
    fgvFocus: `Otimização de imagens, cache de camadas no Dockerfile e execução com usuário non-root.`,
    summary: `Multi-stage builds separam a etapa de compilação (JDK/Maven ou Flutter SDK) da imagem final enxuta (JRE Distroless/Alpine), reduzindo superfície de ataque e tamanho. Instruções frequentes (COPY src) ficam ao final do Dockerfile para aproveitar o cache das dependências.`,
    code: `FROM maven:3.9-eclipse-temurin-21 AS build\n...\nFROM eclipse-temurin:21-jre-alpine\nUSER appuser\nCOPY --from=build /app/target/*.jar app.jar`,
    checklist: [`Diferença entre CMD e ENTRYPOINT`, `COPY vs ADD`, `Execução como usuário não-privilegiado (USER)`]
  },
  {
    id: `dev-2`,
    domain: `DevOps & Segurança`,
    priority: `alta`,
    title: `Kubernetes: Pods, Deployments, Probes (Liveness/Readiness/Startup) & HPA`,
    fgvFocus: `Questão clássica FGV: diferença exata entre Liveness Probe e Readiness Probe em rollouts zero-downtime.`,
    summary: `Readiness Probe verifica se o Pod está pronto para receber tráfego do Service (se falhar, remove dos Endpoints sem reiniciar). Liveness Probe verifica se a aplicação travou (deadlock) e, se falhar, o kubelet reinicia o container. RollingUpdate com maxUnavailable=0 garante zero-downtime.`,
    code: `readinessProbe: { httpGet: { path: /actuator/health/readiness, port: 8080 } }\nlivenessProbe:  { httpGet: { path: /actuator/health/liveness,  port: 8080 } }`,
    checklist: [`Readiness = tráfego; Liveness = reinício; Startup = inicialização lenta`, `HorizontalPodAutoscaler (HPA) e limits/requests`]
  },
  {
    id: `dev-3`,
    domain: `DevOps & Segurança`,
    priority: `media`,
    title: `CI/CD, Estratégias de Deploy (Blue-Green, Canary) & Observabilidade`,
    fgvFocus: `Esteiras automatizadas (SAST/DAST, testes, SonarQube) e os 3 pilares da observabilidade (Logs, Métricas, Traces).`,
    summary: `CI valida build, testes unitários/integração e análise estática (SAST/SonarQube) a cada commit. Blue-Green mantém dois ambientes idênticos para troca instantânea de tráfego; Canary libera gradualmente (5% -> 25% -> 100%). OpenTelemetry padroniza Traces distribuídos com TraceID.`,
    code: `Pipeline: Lint -> Unit Tests -> SAST -> Build Image -> Scan CVE -> Deploy Staging -> Canary Prod`,
    checklist: [`SAST (código fonte) vs DAST (aplicação em execução)`, `Logs estruturados + Prometheus/Grafana + Distributed Tracing`]
  },
  {
    id: `dev-4`,
    domain: `DevOps & Segurança`,
    priority: `alta`,
    title: `OWASP Top 10 & LGPD Aplicada a Sistemas Judiciais`,
    fgvFocus: `BOLA/Broken Access Control, SQL Injection, XSS e requisitos da LGPD (art. 5º, 7º, 46 — Privacy by Design).`,
    summary: `Broken Object Level Authorization (BOLA/IDOR) ocorre quando um usuário altera o ID do processo na URL e acessa autos sigilosos sem checagem de propriedade/sigilo no servidor. LGPD exige minimização de dados, logs de auditoria imutáveis, criptografia em trânsito (TLS 1.3) e repouso.`,
    code: `// Sempre validar no backend se o usuário autenticado tem permissão ao processoId\nauthService.garantirAcessoAosAutos(usuarioJwt, processoId);`,
    checklist: [`Broken Access Control (#1 OWASP)`, `Prepared Statements contra SQLi`, `Controlador vs Operador vs Encarregado (DPO) na LGPD`]
  },
  {
    id: `cnj-1`,
    domain: `Normas CNJ: PDPJ-Br & MNI`,
    priority: `alta`,
    title: `PDPJ-Br (Resolução CNJ nº 335/2020): Arquitetura e Princípios`,
    fgvFocus: `Tema central para TJPB! FGV exige entender que a PDPJ-Br é um ecossistema multisserviço em nuvem para os tribunais.`,
    summary: `A Plataforma Digital do Poder Judiciário Brasileiro (PDPJ-Br, Res. CNJ 335/2020) institui arquitetura orientada a serviços/microsserviços hospedada em nuvem comunitária/pública, com barramento de mensagens (RabbitMQ/Kafka), autenticação única (SSO via Keycloak) e módulos desacoplados reutilizáveis por todos os tribunais.`,
    code: `Componentes-chave PDPJ-Br:\n• SSO Corporativo (Keycloak / OIDC)\n• API Gateway & Marketplace de Microsserviços\n• Barramento de Mensageria / Eventos (mensageria assíncrona)\n• Integração com PJe e sistemas legados dos TJs`,
    checklist: [`Objetivo: eliminar ilhas isoladas e promover desenvolvimento colaborativo`, `Padrão REST/JSON + OpenAPI + OAuth2/OIDC`, `Uso obrigatório pelos tribunais para novos módulos`]
  },
  {
    id: `cnj-2`,
    domain: `Normas CNJ: PDPJ-Br & MNI`,
    priority: `alta`,
    title: `MNI (Resolução CNJ nº 91/2009) e MInG`,
    fgvFocus: `Interoperabilidade entre sistemas processuais (PJe, eproc, Projudi) e órgãos externos (MP, Defensoria, Advocacia).`,
    summary: `O Anexo I cita o Modelo Nacional de Interoperabilidade (MNI, Resolução CNJ nº 91/2009) e o Modelo de Interoperabilidade do Poder Judiciário (MInG). Estude objetivos, fluxos e padrões nos materiais oficiais; versões e implementações específicas são aprofundamento complementar.`,
    code: `Operações clássicas MNI:\n• consultarProcesso(idConsultante, numeroProcesso)\n• entregarManifestacaoProcessual(manifestacao, documentos)\n• consultarAvisosPendentes() / consultarTeorComunicacao()`,
    checklist: [`Papel do WSDL/XSD no MNI 2.2.2`, `Fluxo de intimação eletrônica e manifestação`, `Certificado Digital ICP-Brasil / assinatura eletrônica`]
  },
  {
    id: `cnj-3`,
    domain: `Normas CNJ: PDPJ-Br & MNI`,
    priority: `media`,
    title: `Tabelas Processuais Unificadas (TPUs), Codex & DataJud`,
    fgvFocus: `Padronização semântica nacional: Classes, Assuntos, Movimentos e envio estatístico ao CNJ.`,
    summary: `As TPUs (Res. CNJ 46/2007) unificam códigos de Classes, Assuntos, Movimentos e Documentos em todo o país. O DataJud recebe metadados processuais dos tribunais via API/arquivos padronizados para o painel Justiça em Números; o Codex consolida dados estruturados e textos para IA e BI judicial.`,
    code: `Hierarquia TPU:\nClasse Processual (ex.: Procedimento Comum Cível) -> Assuntos -> Movimentos`,
    checklist: [`Diferenciar TPU (taxonomia), DataJud (base nacional estatística) e MNI (interoperabilidade)`]
  },
  {
    id: `ger-1`,
    domain: `Conhecimentos Gerais FGV`,
    priority: `alta`,
    title: `Língua Portuguesa FGV (10 questões): Interpretação, Reescrita & Semântica`,
    fgvFocus: `Português da FGV é famoso pela cobrança de inferência lógica, valor semântico de conectivos e reescrita sem alteração de sentido.`,
    summary: `Na FGV, questões de Português raramente cobram decoreba pura de nomenclatura gramatical isolada; o foco está em coesão referencial (pronomes relativos/demonstrativos), valor lógico-semântico de conjunções (concessivas vs adversativas), paralelismo sintático e ambiguidade.`,
    code: `Dica FGV: Em questões de reescrita, cheque 3 pontos em ordem:\n1) Manteve o sentido original? 2) Manteve a correção gramatical/crase/regência? 3) É a opção mais precisa?`,
    checklist: [`Resolver baterias específicas de Português FGV`, `Dominar conjunções concessivas (embora, conquanto, malgrado)`]
  },
  {
    id: `ger-2`,
    domain: `Conhecimentos Gerais FGV`,
    priority: `media`,
    title: `Raciocínio Lógico e Matemático (10 questões)`,
    fgvFocus: `A prova de Analista de TI tem 10 questões desta disciplina; Ética e Noções de Informática não compõem o módulo geral deste cargo.`,
    summary: `Revise conjuntos, porcentagem, razões e proporções, regra de três, juros, equações, sistemas, funções, sequências, matrizes, probabilidade, análise combinatória e estatística descritiva. Na parte lógica, estude proposições, conectivos, tabelas-verdade, equivalências, negações, argumentação e diagramas.`,
    code: `Proposição: sentença declarativa com valor lógico verdadeiro ou falso\nRevisão: conectivos → tabela-verdade → equivalências → argumentos`,
    checklist: [`Praticar problemas aritméticos, geométricos e matriciais`, `Revisar proposições simples/compostas e lógica de primeira ordem`]
  }

  ,{
    id: `ger-3`,
    domain: `Conhecimentos Gerais FGV`,
    priority: `alta`,
    title: `RLM Numérico: Probabilidade, Combinatória, Sequências e Estatística`,
    fgvFocus: `O cargo de TI tem 10 questões de Raciocínio Lógico e Matemático; reserve tempo para a parte numérica além da lógica proposicional.`,
    summary: `Revise contagem, permutações e combinações, probabilidade, sequências, matrizes e estatística descritiva. Em problemas, explicite o espaço amostral e as hipóteses antes de calcular; diferencie eventos independentes e mutuamente exclusivos.`,
    code: `P(A ou B) = P(A) + P(B) - P(A e B)
Para eventos independentes: P(A e B) = P(A) × P(B)`,
    checklist: [`Resolver problemas aritméticos, geométricos e matriciais`, `Revisar média, mediana, moda, variância e desvio padrão`]
  },
  {
    id: `alg-1`,
    domain: `Algoritmos & Programação`,
    priority: `alta`,
    title: `Big-O, Estruturas de Dados e Rastreio de Código`,
    fgvFocus: `Compare custos de busca, inserção e remoção em vetores, listas, árvores e heaps; acompanhe cada iteração em pseudocódigo.`,
    summary: `A análise assintótica descreve como o custo cresce com n. Reconheça O(1), O(log n), O(n), O(n log n) e O(n²); em heap binária, consultar a raiz custa O(1), enquanto inserir e remover a raiz custam O(log n).`,
    code: `Busca linear: O(n)
Busca binária em vetor ordenado: O(log n)
Heap: consultar máximo O(1); inserir/remover máximo O(log n)`,
    checklist: [`Diferenciar custo de tempo e de espaço`, `Rastrear laços aninhados, recursão e operações em estruturas de dados`]
  },
  {
    id: `sql-5`,
    domain: `Bancos de Dados & SQL`,
    priority: `alta`,
    title: `SQL: NULL, Lógica Trivalorada, EXISTS e UNION`,
    fgvFocus: `Predicados com NULL podem resultar em UNKNOWN; WHERE mantém apenas linhas cujo predicado seja TRUE.`,
    summary: `Em SQL, NULL não se compara com = ou <>: use IS NULL e IS NOT NULL. UNKNOWN não satisfaz WHERE. UNION remove duplicatas; UNION ALL mantém as linhas repetidas. Use parênteses quando a precedência ou a ordem das operações de conjunto precisar ficar explícita.`,
    code: `x = NULL         -- resultado UNKNOWN
x IS NULL        -- teste correto
A UNION ALL B    -- preserva duplicatas
A UNION B        -- remove duplicatas`,
    checklist: [`Montar tabelas-verdade com TRUE, FALSE e UNKNOWN`, `Distinguir EXISTS, IN, UNION e UNION ALL`]
  },
  {
    id: `sql-6`,
    domain: `Bancos de Dados & SQL`,
    priority: `media`,
    title: `Dependências Funcionais, Normalização e Modelagem Relacional`,
    fgvFocus: `Parta das dependências entre atributos para identificar chaves, redundância e anomalias de atualização.`,
    summary: `Revise chave candidata, dependência funcional e formas normais até BCNF. O Anexo I cobra modelo relacional e normalização; IDEF1X é uma notação que também aparece em provas antigas e entra como complemento de treino.`,
    code: `Se processo_id → classe_processual, classe_processual depende funcionalmente de processo_id.
Evite armazenar a mesma descrição em muitas linhas sem avaliar a dependência.`,
    checklist: [`Identificar dependências parciais e transitivas`, `Diferenciar conteúdo do edital e notações complementares como IDEF1X`]
  },
  {
    id: `eng-1`,
    domain: `Engenharia & Qualidade`,
    priority: `alta`,
    title: `Requisitos, APF/IFPUG, SDD e Qualidade de Software`,
    fgvFocus: `O Anexo I cita elicitação, validação, pontos de função, desenvolvimento orientado a especificações e testes.`,
    summary: `Relacione requisito funcional, não funcional e regra de negócio. Em APF/IFPUG, conte funções de dados e transacionais segundo o escopo. Em qualidade, diferencie testes unitários, integração, aceitação, desempenho e segurança; TDD e mutation testing são práticas complementares.`,
    code: `Necessidade do usuário → requisito verificável → critério de aceitação → caso de teste`,
    checklist: [`Distinguir requisito funcional de requisito não funcional`, `Revisar APF/IFPUG, SDD, TDD, contract testing e métricas de qualidade`]
  },
  {
    id: `ux-1`,
    domain: `Interface & Acessibilidade`,
    priority: `alta`,
    title: `UI/UX e Acessibilidade: eMAG, WCAG, HTML Semântico e ARIA`,
    fgvFocus: `Acessibilidade digital faz parte do Anexo I para desenvolvimento de sistemas; associe princípios a decisões concretas de interface.`,
    summary: `Estude os princípios perceptível, operável, compreensível e robusto da WCAG 2.1/2.2, o eMAG, semântica HTML5, atributos ARIA e compatibilidade com leitores de tela. Wireframes, fluxos de usuário, protótipos e design responsivo também constam do programa.`,
    code: `<button type="button" aria-label="Fechar aviso">×</button>
Use elemento semântico e rótulo acessível; ARIA complementa, não substitui, HTML semântico.`,
    checklist: [`Conferir navegação por teclado, foco visível e contraste`, `Distinguir WCAG, eMAG, HTML semântico e ARIA`]
  }

];

// =========================================================
// DATA: 30 AUTHORIAL PRACTICE QUESTIONS, PROPORTIONED TO THE TJPB OBJECTIVE EXAM
// =========================================================
const QUIZ_QUESTIONS = [
  {
    id: `q1`,
    domain: `Java`,
    topicTag: `Java & Spring Boot • @Transactional & JPA`,
    stem: `No sistema de tramitação eletrônica do TJPB desenvolvido em Spring Boot, uma classe de serviço possui o método público processarLote(), sem anotação transacional, que chama internamente this.salvarGuia(guia), anotado com @Transactional(rollbackFor = Exception.class). Durante testes de carga, verificou-se que, quando uma exceção verificada (Checked Exception) ocorre ao final de salvarGuia(), as inserções anteriores realizadas dentro de salvarGuia() permanecem gravadas no PostgreSQL. A causa técnica correta para esse comportamento é:`,
    options: [
      { letter: `A`, text: `O PostgreSQL não oferece suporte a rollback para Checked Exceptions quando utilizado com Spring Data JPA.` },
      { letter: `B`, text: `A chamada interna via referência this (self-invocation) contorna o proxy AOP do Spring, fazendo com que @Transactional não seja interceptado.` },
      { letter: `C`, text: `O atributo rollbackFor = Exception.class só tem efeito quando combinado com Propagation.REQUIRES_NEW.` },
      { letter: `D`, text: `A anotação @Transactional em métodos públicos exige que o nível de isolamento seja explícito como SERIALIZABLE.` },
      { letter: `E`, text: `O Hibernate faz commit automático após cada comando INSERT antes da conclusão do método de serviço.` }
    ],
    correct: `B`,
    explanation: `O Spring gerencia transações por meio de proxies AOP (JDK Dynamic Proxy ou CGLIB). Quando um método da própria classe chama outro método via this.salvarGuia(), a chamada ocorre diretamente na instância alvo, sem passar pelo proxy; logo, o TransactionInterceptor não é acionado e cada operação no repositório ocorre em auto-commit. As demais alternativas são falsas: PostgreSQL não distingue checked exceptions (conceito Java), rollbackFor funciona com Propagation.REQUIRED padrão, o isolamento padrão (DEFAULT) já suporta rollback e o Hibernate não commita cada INSERT fora de transação gerenciada se houver proxy ativo.`
  },
  {
    id: `q2`,
    domain: `Java`,
    topicTag: `Java & Spring Boot • Desempenho & Concorrência`,
    stem: `Uma API REST em Spring Boot 3 consulta 500 processos judiciais e, para cada processo retornado, itera sobre sua lista de partes (relacionamento @OneToMany com FetchType.LAZY padrão) para montar um DTO de resposta. Logs do Hibernate revelaram a execução de 501 consultas SQL para atender a uma única requisição HTTP. A abordagem arquitetural mais adequada e performática para eliminar o problema N+1 sem carregar colunas binárias desnecessárias da tabela de processos é:`,
    options: [
      { letter: `A`, text: `Alterar globalmente todos os relacionamentos @OneToMany da entidade Processo para FetchType.EAGER.` },
      { letter: `B`, text: `Substituir o método do repositório por uma consulta JPQL com DTO Projection ou @EntityGraph específico para o caso de uso.` },
      { letter: `C`, text: `Anotar o controller REST com @Transactional(readOnly = true) usando o padrão Open Session in View.` },
      { letter: `D`, text: `Trocar o pool de conexões HikariCP pelo C3P0 e aumentar o número máximo de conexões simultâneas.` },
      { letter: `E`, text: `Utilizar java.util.parallelStream() no serviço Java para paralelizar as 500 consultas lazy no mesmo EntityManager.` }
    ],
    correct: `B`,
    explanation: `O clássico problema N+1 resolve-se buscando os dados necessários em uma única consulta (ou lote controlado) usando JOIN FETCH, @EntityGraph ou DTO Projections (que ainda evitam trafegar colunas pesadas não utilizadas no DTO). FetchType.EAGER (A) é má prática pois sempre carrega associações mesmo quando não usadas e pode ainda gerar queries extras em findAll; Open Session in View (C) apenas mascara erro de LazyInitializationException mantendo N+1 ativo; trocar pool (D) não reduz as 501 queries; parallelStream com EntityManager (E) viola thread-safety do EntityManager.`
  },
  {
    id: `q3`,
    domain: `CNJ`,
    topicTag: `Normas CNJ • PDPJ-Br (Resolução 335/2020)`,
    stem: `Considerando as diretrizes técnicas e arquiteturais da Plataforma Digital do Poder Judiciário Brasileiro (PDPJ-Br), instituída pela Resolução CNJ nº 335/2020, um tribunal estadual que deseja desenvolver um novo módulo de cálculo de custas judiciais para integração nacional deve projetar a solução aderente ao modelo:`,
    options: [
      { letter: `A`, text: `Monolítico acoplado diretamente ao banco de dados central do PJe local, expondo Stored Procedures via ODBC.` },
      { letter: `B`, text: `Orientado a serviços/microsserviços em nuvem, com APIs RESTful, autenticação unificada (SSO/OIDC) e comunicação assíncrona via barramento de mensageria.` },
      { letter: `C`, text: `Cliente-servidor desktop em rede privativa MPLS exclusiva, sem uso de API Gateway para evitar latência de rede.` },
      { letter: `D`, text: `Baseado exclusivamente em troca de arquivos CSV em servidor FTP noturno enviado para o DataJud.` },
      { letter: `E`, text: `Proprietário por tribunal, vedando o compartilhamento de código-fonte e artefatos no repositório comunitário do CNJ.` }
    ],
    correct: `B`,
    explanation: `A PDPJ-Br (Res. CNJ nº 335/2020) adota arquitetura orientada a microsserviços em nuvem, desacoplada do núcleo legado dos sistemas processuais, utilizando APIs padronizadas, autenticação centralizada (SSO via Keycloak/OIDC) e mensageria para eventos processuais, promovendo reuso colaborativo entre os tribunais. Acoplamento direto ao banco do PJe (A), arquitetura desktop MPLS fechada (C), batch FTP (D) e vedação ao compartilhamento (E) contrariam frontalmente os princípios da plataforma.`
  },
  {
    id: `q4`,
    domain: `CNJ`,
    topicTag: `Normas CNJ • MNI (Interoperabilidade)`,
    stem: `Na integração entre o sistema processual de um Tribunal de Justiça e o sistema do Ministério Público estadual por meio do Modelo Nacional de Interoperabilidade (MNI 2.2.2), deseja-se automatizar o envio de petições iniciais e a confirmação eletrônica do recebimento de intimações. No contexto desse padrão do CNJ, é correto afirmar que:`,
    options: [
      { letter: `A`, text: `O MNI substitui as Tabelas Processuais Unificadas (TPUs), tornando dispensável o envio de códigos de classe e assunto.` },
      { letter: `B`, text: `As operações padronizadas no contrato WSDL/XSD (como entregarManifestacaoProcessual e consultarAvisosPendentes) permitem interoperabilidade agnóstica à linguagem ou plataforma interna de cada órgão.` },
      { letter: `C`, text: `O MNI 2.2.2 opera exclusivamente por meio de WebSockets bidirecionais sem definição de esquema formal.` },
      { letter: `D`, text: `A entrega de manifestações pelo MNI dispensa autenticação ou assinatura digital dos documentos anexados em PDF.` },
      { letter: `E`, text: `O MNI destina-se apenas à comunicação interna entre gabinetes de primeiro e segundo grau do mesmo tribunal.` }
    ],
    correct: `B`,
    explanation: `O MNI foi concebido justamente para permitir que sistemas distintos (PJe, eproc, sistemas do MP, Defensoria e Advocacia) troquem dados e peças processuais de forma padronizada via contratos formais (WSDL/XSD na versão 2.2.2, com operações como entregarManifestacaoProcessual, consultarProcesso e consultarAvisosPendentes). Ele utiliza e exige códigos das TPUs (logo A é falsa), usa SOAP/HTTP no 2.2.2 (C falsa), exige credenciais/assinatura conforme padrão legal (D falsa) e visa integração interinstitucional, não apenas interna (E falsa).`
  },
  {
    id: `q5`,
    domain: `Arquitetura`,
    topicTag: `System Design • Consistência Distribuída`,
    stem: `Durante a movimentação de um processo no TJPB, o Serviço de Tramitação deve persistir o novo andamento em seu banco PostgreSQL e, obrigatoriamente, notificar o Serviço de Publicação no Diário da Justiça via Apache Kafka. Para evitar o problema de "dual-write" (gravar no banco e falhar ao publicar no broker, ou vice-versa), a solução arquitetural recomendada é:`,
    options: [
      { letter: `A`, text: `Abrir uma transação distribuída XA / Two-Phase Commit envolvendo o PostgreSQL e o cluster Kafka.` },
      { letter: `B`, text: `Aplicar o Transactional Outbox Pattern, persistindo o evento em tabela outbox na mesma transação ACID do andamento e utilizando um relay/CDC (ex.: Debezium) para publicar no Kafka.` },
      { letter: `C`, text: `Publicar a mensagem no Kafka antes de abrir a transação no PostgreSQL para garantir que o evento nunca se perca.` },
      { letter: `D`, text: `Desabilitar os índices da tabela de andamentos para tornar a gravação instantânea e eliminar falhas de rede.` },
      { letter: `E`, text: `Utilizar chamadas HTTP síncronas com timeout infinito do Serviço de Tramitação para o Serviço de Publicação.` }
    ],
    correct: `B`,
    explanation: `O Transactional Outbox Pattern resolve o dual-write garantindo atomicidade local: o estado de negócio e o registro do evento são gravados na mesma transação ACID do banco. Em seguida, um publicador assíncrono (polling ou CDC com Debezium) envia os eventos ao Kafka com entrega pelo menos uma vez (at-least-once), devendo os consumidores serem idempotentes. XA/2PC (A) não é suportado de forma escalável entre Kafka e RDBMS em microsserviços; publicar antes do commit (C) gera eventos fantasmas se o banco sofrer rollback; HTTP síncrono infinito (E) causa exaustão de threads e falha em cascata.`
  },
  {
    id: `q6`,
    domain: `Arquitetura`,
    topicTag: `System Design • Resiliência & Cache`,
    stem: `Um portal de consulta pública processual sofre picos súbitos de acesso quando decisões de grande repercussão são publicadas. O serviço de consulta depende de uma API externa de certidões que passou a responder com lentidão extrema (15 segundos por chamada), esgotando as threads do portal e derrubando todo o sistema. A combinação de padrões mais indicada para isolar a falha e proteger o portal é:`,
    options: [
      { letter: `A`, text: `Remover todos os timeouts HTTP e aumentar o tamanho da fila de requisições no servidor web para 100.000.` },
      { letter: `B`, text: `Implementar Timeout agressivo, Bulkhead (isolamento de pool) e Circuit Breaker com resposta de fallback degradada para a API externa.` },
      { letter: `C`, text: `Adicionar Retry automático imediato de 10 tentativas sem intervalo em cada requisição que sofrer lentidão.` },
      { letter: `D`, text: `Migrar o banco de dados de leitura para o nível de isolamento SERIALIZABLE.` },
      { letter: `E`, text: `Substituir o protocolo HTTPS por HTTP simples para reduzir a sobrecarga do handshake TLS.` }
    ],
    correct: `B`,
    explanation: `Quando uma dependência externa degrada, threads ficam presas esperando resposta. Definir timeouts curtos + Bulkhead (limitar threads dedicadas àquela dependência) + Circuit Breaker (abrir o circuito após taxa de falha e retornar fallback rápido) impede que a falha se propague para o restante do portal. Aumentar fila sem timeout (A) ou fazer retry imediato em massa (C) agrava o efeito cascata (retry storm); SERIALIZABLE (D) piora contenção; remover HTTPS (E) é inseguro e irrelevante para o gargalo de 15s.`
  },
  {
    id: `q7`,
    domain: `Flutter`,
    topicTag: `Flutter • Renderização & Keys`,
    stem: `No aplicativo móvel oficial do TJPB em Flutter, uma tela exibe uma lista dinâmica de processos favoritos onde o usuário pode reordenar ou remover cards. Cada card é um StatefulWidget que mantém localmente um estado visual (ex.: se os detalhes da última movimentação estão expandidos). Ao remover o primeiro item da lista via setState(), percebeu-se que o estado "expandido" do primeiro item foi herdado erroneamente pelo segundo item que subiu para a posição 0. A correção idiomática em Flutter é:`,
    options: [
      { letter: `A`, text: `Converter a lista de StatefulWidgets em um SingleChildScrollView com Column estática sem builder.` },
      { letter: `B`, text: `Atribuir uma Key única e estável baseada no identificador do processo (ex.: ValueKey(processo.id)) na raiz de cada card da lista.` },
      { letter: `C`, text: `Substituir ValueKey por UniqueKey() dentro do método build() para recriar todos os widgets a cada frame.` },
      { letter: `D`, text: `Chamar didUpdateWidget() manualmente dentro de initState() para forçar a limpeza do estado anterior.` },
      { letter: `E`, text: `Mover o código de remoção do item para dentro de um Isolate separado.` }
    ],
    correct: `B`,
    explanation: `O algoritmo de reconciliação da árvore de Elements do Flutter compara Widgets pelo runtimeType e pela Key. Sem Key, ao remover o índice 0, o Element na posição 0 vê outro Widget do mesmo tipo na posição 0 e reaproveita o State antigo! Usar ValueKey(processo.id) vincula o Element/State ao ID real do item. UniqueKey() no build() (C) destruiria e recriaria o estado a cada rebuild, perdendo a expansão; chamar didUpdateWidget manualmente (D) viola o ciclo de vida gerenciado pelo framework.`
  },
  {
    id: `q8`,
    domain: `Flutter`,
    topicTag: `Flutter • Concorrência & Isolates`,
    stem: `Um módulo do aplicativo Flutter do tribunal precisa descriptografar e parsear um arquivo JSON de 25 MB contendo metadados offline de pautas de audiência. Quando executado diretamente com await no evento de clique do botão, a animação do CircularProgressIndicator congela completamente por cerca de 2 segundos (jank). Isso ocorre e deve ser resolvido porque:`,
    options: [
      { letter: `A`, text: `O comando await no Dart bloqueia o Garbage Collector até a conclusão da CPU; deve-se usar Future.microtask().` },
      { letter: `B`, text: `Código síncrono CPU-bound roda no Isolate principal (UI Thread), bloqueando o Event Loop de renderizar frames; deve-se delegar o trabalho para um Isolate secundário (Isolate.run / compute).` },
      { letter: `C`, text: `O CircularProgressIndicator só anima corretamente dentro de um BlocListener e não dentro de um StatefulWidget.` },
      { letter: `D`, text: `O Dart permite apenas uma Future ativa por vez; deve-se converter a função em Stream.periodic.` },
      { letter: `E`, text: `Deve-se substituir o JSON por XML, pois o Dart VM processa XML nativamente em threads de GPU.` }
    ],
    correct: `B`,
    explanation: `Em Dart, async/await não cria threads paralelas: o código executa no Isolate principal (mesmo onde ocorre o desenho de frames a 60/120 Hz). Parsing de JSON de 25 MB e descriptografia são tarefas CPU-bound que travam o Event Loop. A solução correta é mover o processamento pesado para outro Isolate via Isolate.run() ou compute(), mantendo o Isolate principal livre para animar o spinner suavemente.`
  },
  {
    id: `q9`,
    domain: `SQL`,
    topicTag: `PostgreSQL • Índices & EXPLAIN ANALYZE`,
    stem: `A tabela movimentacoes_processo (50 milhões de linhas) possui o índice B-Tree composto idx_mov_proc_data ON movimentacoes_processo (processo_id, data_movimento DESC). Ao executar a consulta:\nSELECT * FROM movimentacoes_processo WHERE EXTRACT(YEAR FROM data_movimento) = 2026;\no PostgreSQL realizou um Parallel Seq Scan em toda a tabela em vez de usar o índice. As duas razões técnicas combinadas que explicam esse plano de execução são:`,
    options: [
      { letter: `A`, text: `O índice é DESC (inválido para anos pares) e o SELECT * proíbe uso de B-Tree no PostgreSQL.` },
      { letter: `B`, text: `A coluna data_movimento não é a coluna líder (mais à esquerda) do índice composto e a aplicação da função EXTRACT() torna o predicado não-SARGable para um índice B-Tree padrão.` },
      { letter: `C`, text: `Tabelas com mais de 10 milhões de linhas desativam automaticamente índices B-Tree em favor de índices Hash.` },
      { letter: `D`, text: `O comando EXTRACT() exige nível de isolamento REPEATABLE READ para habilitar Index Scan.` },
      { letter: `E`, text: `Índices compostos no PostgreSQL só podem ser utilizados quando a cláusula ORDER BY é idêntica à cláusula WHERE.` }
    ],
    correct: `B`,
    explanation: `Em um índice B-Tree composto (A, B), buscas eficientes por igualdade ou faixa começam pela coluna líder A (processo_id). Além disso, aplicar função sobre a coluna indexada (EXTRACT(YEAR FROM data_movimento) = 2026) impede o uso direto de um índice sobre data_movimento (non-SARGable); o ideal seria criar índice adequado em data_movimento e usar intervalo sargable: data_movimento >= '2026-01-01' AND data_movimento < '2027-01-01'.`
  },
  {
    id: `q10`,
    domain: `SQL`,
    topicTag: `SQL Avançado • Window Functions & MVCC`,
    stem: `Em um relatório gerencial do TJPB no PostgreSQL, deseja-se listar TODAS as movimentações de cada processo juntamente com a data da movimentação imediatamente anterior do mesmo processo, mantendo todas as linhas no resultado e preservando a ordem cronológica. O recurso SQL padrão mais adequado para obter a data anterior sem realizar auto-junção (self-join) complexa é:`,
    options: [
      { letter: `A`, text: `GROUP BY processo_id, data_movimento com a função de agregação MIN().` },
      { letter: `B`, text: `A Window Function LAG(data_movimento) OVER (PARTITION BY processo_id ORDER BY data_movimento ASC).` },
      { letter: `C`, text: `A cláusula HAVING COUNT(*) > 1 combinada com DISTINCT ON (processo_id).` },
      { letter: `D`, text: `A função escalar COALESCE() aplicada diretamente sobre uma subconsulta não correlacionada.` },
      { letter: `E`, text: `Um gatilho (TRIGGER AFTER SELECT) que atualize uma coluna temporária na tabela.` }
    ],
    correct: `B`,
    explanation: `Window Functions operam sobre janelas definidas por PARTITION BY e ORDER BY sem colapsar as linhas da tabela (diferentemente de GROUP BY). LAG(coluna) acessa o valor da linha anterior na partição ordenada; LEAD(coluna) acessa a próxima linha. Note ainda que TRIGGER AFTER SELECT (E) sequer existe no PostgreSQL.`
  },
  {
    id: `q11`,
    domain: `DevOps`,
    topicTag: `Kubernetes • Probes & Alta Disponibilidade`,
    stem: `Um microsserviço Java do TJPB implantado em Kubernetes demora 45 segundos para carregar caches iniciais na subida e, ocasionalmente, pode sofrer travamento permanente de threads em produção. Para evitar que o tráfego chegue antes da aplicação aquecer, evitar reinícios falsos durante a subida lenta e garantir recuperação automática em caso de travamento definitivo, deve-se configurar:`,
    options: [
      { letter: `A`, text: `Apenas livenessProbe com initialDelaySeconds: 5 para reiniciar o pod rapidamente caso demore mais de 5s.` },
      { letter: `B`, text: `startupProbe (para proteger a inicialização de 45s), readinessProbe (para liberar o tráfego do Service apenas quando pronto) e livenessProbe (para reiniciar o container se travar definitivamente).` },
      { letter: `C`, text: `Somente readinessProbe apontando para a porta TCP 22 e desativar livenessProbe.` },
      { letter: `D`, text: `HorizontalPodAutoscaler com minReplicas: 0 para desligar o serviço durante o aquecimento.` },
      { letter: `E`, text: `Strategy type: Recreate no Deployment, pois RollingUpdate impede o funcionamento de probes.` }
    ],
    correct: `B`,
    explanation: `A tríade de probes do Kubernetes tem papéis distintos: startupProbe desabilita liveness e readiness até que a aplicação conclua a subida lenta (evitando loop de CrashLoopBackOff); readinessProbe controla a inclusão/remoção do Pod nos Endpoints do Service (sem reiniciar o container); livenessProbe detecta deadlocks/travamentos irrecuperáveis e reinicia o container.`
  },
  {
    id: `q12`,
    domain: `DevOps`,
    topicTag: `Segurança & LGPD • OWASP Top 10`,
    stem: `Em auditoria de segurança em uma API REST de consulta de documentos processuais do tribunal, identificou-se que um advogado autenticado com token JWT válido conseguia visualizar anexos de processos em segredo de justiça nos quais NÃO estava habilitado, simplesmente alterando o parâmetro numérico na URL GET /api/v1/documentos/98421. Essa vulnerabilidade corresponde no OWASP Top 10 (e OWASP API Security) a:`,
    options: [
      { letter: `A`, text: `Cross-Site Scripting Armazenado (Stored XSS), pois o ID numérico é refletido no cabeçalho HTTP.` },
      { letter: `B`, text: `Broken Object Level Authorization (BOLA / Broken Access Control), pela ausência de verificação no servidor de que o usuário autenticado possui permissão específica sobre o recurso solicitado.` },
      { letter: `C`, text: `Server-Side Request Forgery (SSRF), decorrente do uso de tokens JWT assimétricos.` },
      { letter: `D`, text: `SQL Injection de segunda ordem, causado pela numeração sequencial das chaves primárias.` },
      { letter: `E`, text: `Ausência de CORS (Cross-Origin Resource Sharing) restritivo no navegador do advogado.` }
    ],
    correct: `B`,
    explanation: `Autenticar o usuário (JWT válido) não basta: é indispensável validar autorização no nível do objeto (Object-Level Authorization) no backend, checando se o usuário logado figura como parte, procurador habilitado ou servidor autorizado para aquele documento/processo específico. A falha descrita é o clássico BOLA/IDOR (categoria Broken Access Control, #1 do OWASP Top 10 e API1:2023).`
  },
  {
    id: `q13`,
    domain: `SQL`,
    topicTag: `SQL • NULL e lógica de três valores`,
    stem: `Em SQL, ao avaliar a expressão NULL = NULL em uma condição WHERE, qual é o resultado lógico?`,
    options: [
      { letter: `A`, text: `TRUE, pois os dois operandos representam ausência de valor.` },
      { letter: `B`, text: `FALSE, pois dois valores ausentes são diferentes.` },
      { letter: `C`, text: `UNKNOWN (desconhecido); por isso, a comparação correta para ausência é IS NULL.` },
      { letter: `D`, text: `Erro de sintaxe em qualquer dialeto SQL.` },
      { letter: `E`, text: `NULL, que o WHERE converte automaticamente em TRUE.` }
    ],
    correct: `C`,
    explanation: `NULL representa valor desconhecido, então comparações comuns com NULL (inclusive NULL = NULL) resultam em UNKNOWN na lógica de três valores. WHERE mantém apenas linhas cuja condição seja TRUE; use IS NULL ou IS NOT NULL para testar ausência.`
  },
  {
    id: `q14`,
    domain: `SQL`,
    topicTag: `SQL • UNION e UNION ALL`,
    stem: `Duas consultas compatíveis retornam linhas repetidas. Qual afirmação descreve corretamente UNION ALL e UNION?`,
    options: [
      { letter: `A`, text: `UNION ALL elimina duplicatas; UNION as mantém.` },
      { letter: `B`, text: `Ambos mantêm duplicatas e diferem apenas na ordenação.` },
      { letter: `C`, text: `UNION ALL preserva duplicatas; UNION elimina linhas duplicadas do resultado combinado.` },
      { letter: `D`, text: `UNION ALL só aceita colunas numéricas.` },
      { letter: `E`, text: `UNION exige uma chave estrangeira entre as consultas.` }
    ],
    correct: `C`,
    explanation: `UNION ALL concatena os resultados preservando duplicatas e normalmente evita o custo de deduplicação. UNION aplica semântica distinta ao resultado combinado, removendo linhas repetidas; ambos exigem número compatível de colunas e tipos compatíveis.`
  },
  {
    id: `q15`,
    domain: `RLM`,
    topicTag: `Raciocínio Lógico • negação de condicional`,
    stem: `Considere a proposição “Se o sistema foi homologado (P), então pode entrar em produção (Q)”. Qual é a negação lógica dessa condicional?`,
    options: [
      { letter: `A`, text: `Se não P, então não Q.` },
      { letter: `B`, text: `P ou Q.` },
      { letter: `C`, text: `Não P e Q.` },
      { letter: `D`, text: `P e não Q.` },
      { letter: `E`, text: `Não P ou Q.` }
    ],
    correct: `D`,
    explanation: `A condicional P → Q só é falsa quando P é verdadeira e Q é falsa. Portanto, ¬(P → Q) equivale a P ∧ ¬Q.`
  },
  {
    id: `q16`,
    domain: `DevOps`,
    topicTag: `Segurança • assinatura e confidencialidade`,
    stem: `Uma aplicação precisa assinar digitalmente um documento para permitir a verificação da autoria e, também, enviar seu conteúdo com confidencialidade a uma destinatária. Qual combinação de chaves atende aos dois objetivos?`,
    options: [
      { letter: `A`, text: `Assinar com a chave privada do remetente e cifrar para a destinatária com a chave pública dela.` },
      { letter: `B`, text: `Assinar com a chave pública do remetente e cifrar com a chave privada da destinatária.` },
      { letter: `C`, text: `Assinar e cifrar com a chave pública do remetente.` },
      { letter: `D`, text: `Assinar com a chave privada da destinatária e cifrar com a chave pública do remetente.` },
      { letter: `E`, text: `Usar a mesma chave privada compartilhada para assinatura e cifragem assimétrica.` }
    ],
    correct: `A`,
    explanation: `A assinatura é produzida com a chave privada do remetente e verificada com sua chave pública. Para confidencialidade, cifra-se para a destinatária usando a chave pública dela; somente a chave privada correspondente permite decifrar.`
  },
  {
    id: `q17`,
    domain: `Algoritmos`,
    topicTag: `Algoritmos • heap binário`,
    stem: `Em um heap binário implementado em vetor, qual conjunto de custos assintóticos está correto para consultar a raiz, inserir um elemento e construir o heap a partir de n elementos?`,
    options: [
      { letter: `A`, text: `Raiz O(log n), inserção O(1), construção O(n log n).` },
      { letter: `B`, text: `Raiz O(1), inserção O(log n), construção bottom-up O(n).` },
      { letter: `C`, text: `Raiz O(n), inserção O(log n), construção O(log n).` },
      { letter: `D`, text: `Raiz O(1), inserção O(n), construção O(n²).` },
      { letter: `E`, text: `Todas as operações são O(1).` }
    ],
    correct: `B`,
    explanation: `A raiz fica na posição inicial do vetor e pode ser consultada em O(1). Inserção restaura a propriedade do heap subindo pela altura, O(log n). A construção bottom-up por heapify é O(n), embora inserir n itens um a um resulte em O(n log n).`
  },
  {
    id: `q18`,
    domain: `RLM`,
    topicTag: `Raciocínio Lógico • porcentagem`,
    stem: `Uma equipe analisou 240 solicitações. Um quarto foi classificado como urgente; em seguida, metade das solicitações restantes foi validada automaticamente. Quantas foram validadas automaticamente?`,
    options: [
      { letter: `A`, text: `60.` },
      { letter: `B`, text: `72.` },
      { letter: `C`, text: `90.` },
      { letter: `D`, text: `120.` },
      { letter: `E`, text: `180.` }
    ],
    correct: `C`,
    explanation: `Um quarto de 240 corresponde a 60 urgentes. Restam 240 − 60 = 180; metade desse total é 90 solicitações validadas automaticamente.`
  },
  {
    id: `q19`,
    domain: `Português`,
    topicTag: `Português • coesão e conectores`,
    stem: `Leia: “O relatório foi publicado; contudo, a fila de processamento continuou crescendo.” Nesse contexto, o conector “contudo” estabelece uma relação de:`,
    options: [
      { letter: `A`, text: `causa entre a publicação do relatório e o aumento da fila.` },
      { letter: `B`, text: `conclusão que decorre da publicação do relatório.` },
      { letter: `C`, text: `contraste entre a publicação e a persistência do problema.` },
      { letter: `D`, text: `explicação que detalha o conteúdo do relatório.` },
      { letter: `E`, text: `condição necessária para o processamento da fila.` }
    ],
    correct: `C`,
    explanation: `“Contudo” é uma conjunção adversativa: introduz uma ideia que contrasta com a expectativa criada pela oração anterior. A publicação ocorreu, mas o problema da fila persistiu.`
  },
  {
    id: `q20`,
    domain: `Português`,
    topicTag: `Português • valor semântico das conjunções`,
    stem: `Em “Os registros foram preservados para que a auditoria pudesse reconstituir as operações”, a expressão “para que” indica:`,
    options: [
      { letter: `A`, text: `causa da preservação dos registros.` },
      { letter: `B`, text: `finalidade da preservação dos registros.` },
      { letter: `C`, text: `concessão diante da auditoria.` },
      { letter: `D`, text: `comparação entre registros e operações.` },
      { letter: `E`, text: `consequência inevitável da auditoria.` }
    ],
    correct: `B`,
    explanation: `A locução “para que” introduz uma oração subordinada adverbial final: reter os registros tem o objetivo de permitir a auditoria.`
  },
  {
    id: `q21`,
    domain: `Português`,
    topicTag: `Português • ambiguidade sintática`,
    stem: `A frase “O analista encontrou o diretor com o relatório” admite duas leituras porque a expressão “com o relatório” pode indicar:`,
    options: [
      { letter: `A`, text: `o instrumento usado pelo analista ou uma característica do diretor encontrado.` },
      { letter: `B`, text: `a causa do relatório e o destino do analista.` },
      { letter: `C`, text: `somente o momento em que o diretor foi encontrado.` },
      { letter: `D`, text: `uma condição necessária para que o diretor pudesse ser localizado.` },
      { letter: `E`, text: `a conclusão de que o relatório foi escrito pelo diretor.` }
    ],
    correct: `B`,
    explanation: `O sintagma preposicionado “com o relatório” pode modificar o verbo (o analista usou o relatório para encontrar alguém) ou o nome “diretor” (o diretor estava com o relatório). A ambiguidade decorre da ligação do modificador.`
  },
  {
    id: `q22`,
    domain: `Português`,
    topicTag: `Português • concordância verbal`,
    stem: `Assinale a frase que está de acordo com a norma-padrão quanto à concordância verbal.`,
    options: [
      { letter: `A`, text: `Fazem três meses que a equipe iniciou a migração.` },
      { letter: `B`, text: `Faz três meses que a equipe iniciou a migração.` },
      { letter: `C`, text: `Houveram falhas durante a publicação.` },
      { letter: `D`, text: `Existe relatórios pendentes de validação.` },
      { letter: `E`, text: `Faltou revisar os logs e as métricas foram analisado.` }
    ],
    correct: `B`,
    explanation: `O verbo “fazer”, indicando tempo decorrido, é impessoal e permanece na terceira pessoa do singular: “Faz três meses”. “Haver” com sentido de existir também seria impessoal; “existir” e “faltar” concordam com seus sujeitos.`
  },
  {
    id: `q23`,
    domain: `Português`,
    topicTag: `Português • compreensão de texto`,
    stem: `Leia: “A publicação do serviço foi adiada: ainda faltavam os testes de carga e a revisão das permissões de acesso.” Qual conclusão está diretamente apoiada pelo trecho?`,
    options: [
      { letter: `A`, text: `A publicação foi postergada porque duas verificações ainda estavam pendentes.` },
      { letter: `B`, text: `Os testes de carga foram concluídos e aprovados.` },
      { letter: `C`, text: `As permissões foram revisadas depois da publicação.` },
      { letter: `D`, text: `A equipe decidiu cancelar definitivamente o serviço.` },
      { letter: `E`, text: `O adiamento foi causado por falta de capacidade do servidor em produção.` }
    ],
    correct: `A`,
    explanation: `O texto declara o adiamento e explicita duas tarefas que faltavam. Não informa o resultado dos testes, uma falha já observada em produção nem cancelamento definitivo.`
  },
  {
    id: `q24`,
    domain: `RLM`,
    topicTag: `Raciocínio Lógico • inferência condicional`,
    stem: `Considere: “Se uma versão é aprovada na revisão (P), então passa pela verificação de segurança (Q)”. Sabe-se que uma versão foi aprovada na revisão. Qual conclusão decorre das premissas?`,
    options: [
      { letter: `A`, text: `A versão não passou pela verificação de segurança.` },
      { letter: `B`, text: `A versão passou pela verificação de segurança.` },
      { letter: `C`, text: `A verificação de segurança foi aprovada, logo a revisão ocorreu.` },
      { letter: `D`, text: `A versão foi rejeitada na revisão.` },
      { letter: `E`, text: `Não é possível concluir nada sobre Q.` }
    ],
    correct: `B`,
    explanation: `De P → Q e P, aplica-se modus ponens e conclui-se Q. A inferência inversa, de Q para P, não seria válida sem outra premissa.`
  },
  {
    id: `q25`,
    domain: `RLM`,
    topicTag: `Raciocínio Lógico • razão e proporção`,
    stem: `Em um conjunto de 160 alertas, três oitavos foram gerados automaticamente. Quantos alertas foram gerados automaticamente?`,
    options: [
      { letter: `A`, text: `40.` },
      { letter: `B`, text: `50.` },
      { letter: `C`, text: `60.` },
      { letter: `D`, text: `80.` },
      { letter: `E`, text: `120.` }
    ],
    correct: `C`,
    explanation: `160 ÷ 8 = 20; três partes correspondem a 3 × 20 = 60 alertas.`
  },
  {
    id: `q26`,
    domain: `RLM`,
    topicTag: `Raciocínio Lógico • sequência numérica`,
    stem: `Observe a sequência 3, 7, 15, 31, ... . Mantido o mesmo padrão, qual é o próximo termo?`,
    options: [
      { letter: `A`, text: `47.` },
      { letter: `B`, text: `55.` },
      { letter: `C`, text: `61.` },
      { letter: `D`, text: `63.` },
      { letter: `E`, text: `65.` }
    ],
    correct: `D`,
    explanation: `Cada termo é o dobro do anterior mais um: 3×2+1=7, 7×2+1=15, 15×2+1=31; portanto, 31×2+1=63.`
  },
  {
    id: `q27`,
    domain: `Engenharia`,
    topicTag: `Engenharia de Software • padrão Strategy`,
    stem: `Um sistema precisa escolher entre diferentes algoritmos de cálculo em tempo de execução. Qual benefício caracteriza o padrão Strategy?`,
    options: [
      { letter: `A`, text: `Encapsular algoritmos intercambiáveis atrás de uma interface comum, permitindo variar o comportamento sem alterar o cliente.` },
      { letter: `B`, text: `Garantir que toda a aplicação tenha uma única instância global de cada objeto.` },
      { letter: `C`, text: `Criar famílias de objetos relacionados sem expor suas classes concretas.` },
      { letter: `D`, text: `Percorrer uma coleção sem revelar sua representação interna.` },
      { letter: `E`, text: `Adicionar responsabilidades a um objeto por composição, sem criar subclasses.` }
    ],
    correct: `A`,
    explanation: `Strategy define uma família de algoritmos, encapsula cada um e permite substituí-los. Singleton, Abstract Factory, Iterator e Decorator correspondem às descrições das demais alternativas.`
  },
  {
    id: `q28`,
    domain: `Arquitetura`,
    topicTag: `Arquitetura • mensageria e idempotência`,
    stem: `Um consumidor de mensagens pode receber novamente um evento após uma falha e reinício. Como evitar que a repetição produza efeitos duplicados no sistema?`,
    options: [
      { letter: `A`, text: `Desativar confirmações do broker e manter cada mensagem indefinidamente na fila.` },
      { letter: `B`, text: `Tornar o processamento idempotente, usando uma chave de evento ou registro de deduplicação.` },
      { letter: `C`, text: `Aumentar o número de consumidores sem controlar concorrência.` },
      { letter: `D`, text: `Substituir a fila por chamadas HTTP síncronas dentro da transação do produtor.` },
      { letter: `E`, text: `Descartar todo evento recebido depois de uma indisponibilidade.` }
    ],
    correct: `B`,
    explanation: `Em entrega pelo menos uma vez, a duplicação pode ocorrer. Um consumidor idempotente detecta o identificador do evento já aplicado e evita repetir o efeito; a fila continua permitindo reprocessamento seguro.`
  },
  {
    id: `q29`,
    domain: `SQL`,
    topicTag: `Dados • modelo dimensional`,
    stem: `Em um esquema estrela de um data warehouse, qual é a função típica da tabela fato?`,
    options: [
      { letter: `A`, text: `Armazenar medidas de eventos e referências às dimensões que descrevem esses eventos.` },
      { letter: `B`, text: `Guardar exclusivamente os nomes e descrições textuais das entidades.` },
      { letter: `C`, text: `Substituir as dimensões e impor normalização total em todas as consultas analíticas.` },
      { letter: `D`, text: `Manter apenas dados temporários de sessão da aplicação transacional.` },
      { letter: `E`, text: `Armazenar procedimentos SQL sem dados nem relacionamentos.` }
    ],
    correct: `A`,
    explanation: `A tabela fato registra eventos e medidas analisáveis, relacionando-se às dimensões por chaves. As dimensões fornecem contexto descritivo, como tempo, unidade, sistema ou tipo de ocorrência.`
  },
  {
    id: `q30`,
    domain: `Redes`,
    topicTag: `Redes • modelo OSI e roteamento`,
    stem: `No modelo OSI, a função de encaminhar pacotes entre redes com base em endereços IP pertence principalmente a qual camada?`,
    options: [
      { letter: `A`, text: `Aplicação.` },
      { letter: `B`, text: `Apresentação.` },
      { letter: `C`, text: `Sessão.` },
      { letter: `D`, text: `Transporte.` },
      { letter: `E`, text: `Rede.` }
    ],
    correct: `E`,
    explanation: `A camada de Rede (camada 3) trata do endereçamento lógico e do roteamento entre redes. A camada de Transporte (camada 4) trabalha com comunicação fim a fim e portas.`
  }
];

// =========================================================
// DATA: 2 CASE STUDIES (30-LINE PRACTICE)
// =========================================================
const ESSAY_CASES = {
  case1: {
    title: `Caso 01 — Integração à PDPJ-Br, Gargalos em MNI/SQL e Conformidade LGPD`,
    context: `O Tribunal de Justiça da Paraíba (TJPB) opera um sistema processual legado que recebe diariamente 45 mil petições e consultas automatizadas via Modelo Nacional de Interoperabilidade (MNI 2.2.2) oriundas de órgãos externos. Nos horários de pico (14h–17h), o tempo de resposta das consultas ultrapassa 18 segundos, ocorrendo timeouts em cascata que indisponibilizam também o protocolo de petições urgentes. A equipe diagnosticou: (i) uma consulta SQL crítica na tabela movimentacoes (80 milhões de linhas) utiliza filtro WHERE TO_CHAR(data_criacao, 'YYYY-MM') = '2026-11' com JOIN síncrono em arquivos PDF armazenados como BYTEA na mesma tabela; (ii) o módulo de protocolo grava o recebimento no banco e chama sincronamente a API de notificação da PDPJ-Br dentro da mesma requisição HTTP; e (iii) logs de aplicação registram em texto claro o payload completo dos documentos e CPFs das partes.`,
    prompt: `Com base nas diretrizes do Edital nº 01/2026 (item 10.7.2), redija um Estudo de Caso de até 30 linhas abordando: 1) Análise crítica e identificação dos 3 problemas técnicos/normativos envolvidos; 2) Fundamentação técnica (SQL/Banco, Arquitetura Distribuída, PDPJ-Br/MNI) e normativa (Res. CNJ 335/2020 e LGPD); 3) Proposição objetiva de soluções e encaminhamentos arquiteturais para garantir alta disponibilidade, desempenho e conformidade.`,
    modelParagraphs: [
      `O cenário apresentado compromete a continuidade dos serviços jurisdicionais do TJPB por falhas acopladas de banco de dados, arquitetura distribuída e segurança da informação. Identificam-se três problemas centrais: (1) degradação severa de I/O e varredura completa (Seq Scan) na tabela de movimentações pelo uso de predicado não-SARGable e armazenamento de binários BYTEA junto a metadados; (2) acoplamento síncrono entre o protocolo local e a notificação à PDPJ-Br, gerando falhas em cascata sob pico de tráfego no MNI; e (3) exposição indevida de dados pessoais e sensíveis em logs de aplicação em texto claro.`,
      `Sob a ótica de bancos de dados, a função TO_CHAR(data_criacao, 'YYYY-MM') impede o uso de índices B-Tree sobre a coluna temporal, enquanto colunas BYTEA inflam os blocos de dados (TOAST/buffers), degradando leituras frequentes. Arquiteturalmente, a chamada HTTP síncrona para API externa dentro da transação de protocolo viola o desacoplamento preconizado pela Resolução CNJ nº 335/2020 (PDPJ-Br), que orienta a adoção de microsserviços em nuvem integrados via barramento assíncrono de mensageria. Adicionalmente, o registro de CPFs e payloads integrais em logs viola os princípios de necessidade, segurança e prevenção da LGPD (Lei nº 13.709/2018, arts. 6º e 46).`,
      `Como solução para o banco de dados, propõe-se reescrever o predicado para intervalo sargable (data_criacao >= '2026-11-01' AND data_criacao < '2026-12-01') apoiado por índice B-Tree composto adequado, além de segregar os PDFs binários para Object Storage compatível com S3 (mantendo apenas URI e hash SHA-256 no PostgreSQL) e aplicar particionamento temporal na tabela. Para o fluxo MNI/PDPJ-Br, recomenda-se aplicar o Transactional Outbox Pattern: persistir o protocolo e o evento de notificação na mesma transação ACID e publicar assincronamente em broker (Kafka/RabbitMQ) via CDC, protegendo eventuais chamadas externas remanescentes com Timeout curto, Bulkhead e Circuit Breaker. Por fim, deve-se implementar mascaramento/redação de dados pessoais nos logs estruturados, utilizando apenas identificadores de correlação (TraceID/hash) e controle de acesso restrito.`,
      `Em síntese, a dissociação entre armazenamento de metadados e binários, aliada à mensageria assíncrona aderente à PDPJ-Br e à higiene de logs conforme a LGPD, eliminará os timeouts em cascata, reduzirá a latência do MNI e assegurará rastreabilidade e conformidade institucional ao TJPB.`
    ],
    rubricNotes: `Rubrica autoral sugerida (não oficial; 40 pts): Diagnóstico claro dos 3 problemas sem copiar o enunciado (10 pts); Fundamentação precisa citando predicado não-SARGable, acoplamento síncrono/Res. CNJ 335/2020 e LGPD arts. 6º/46 (14 pts); Soluções técnicas concretas — intervalo sargable, Object Storage + hash, Outbox/Mensageria/Circuit Breaker, mascaramento de logs (12 pts); Coesão, objetividade e limite de 30 linhas (4 pts).`
  },
  case2: {
    title: `Caso 02 — App Judicial em Flutter, API Spring Boot e Deploy Zero-Downtime`,
    context: `O TJPB lançou um aplicativo em Flutter para advogados e partes acompanharem intimações publicadas no Diário da Justiça Eletrônico (DJE), consumindo uma API REST em Java/Spring Boot hospedada em cluster Kubernetes. Nos dias de publicação em massa (8h–10h), observam-se três falhas graves: (i) ao atualizar o backend durante o expediente, requisições em andamento retornam erro HTTP 502 porque os novos Pods recebem tráfego antes de concluir o carregamento do contexto Spring e das chaves JWK da PDPJ-Br; (ii) o endpoint GET /intimacoes/{id} valida apenas se o token JWT é autêntico, sem checar o vínculo do usuário ao processo, permitindo acesso indevido por alteração de ID na URL; e (iii) no app Flutter, quando o usuário remove uma intimação lida da lista dinâmica de cards StatefulWidget, o estado de destaque visual é transferido incorretamente para o card seguinte.`,
    prompt: `Com base nas diretrizes do Edital nº 01/2026 (item 10.7.2), redija um Estudo de Caso de até 30 linhas contendo: 1) Identificação objetiva dos três problemas (DevOps/K8s, Segurança Spring e Flutter); 2) Fundamentação técnica das causas-raiz à luz da engenharia de software e OWASP/LGPD; 3) Encaminhamentos e soluções definitivas para cada camada.`,
    modelParagraphs: [
      `O funcionamento contínuo e seguro do aplicativo móvel do TJPB exige correções coordenadas na orquestração Kubernetes, na autorização da API Spring Boot e na gestão da árvore de elementos em Flutter. Identificam-se três falhas críticas: (1) indisponibilidade durante atualizações (erros 502) por ausência de sondas adequadas de inicialização e prontidão no Kubernetes; (2) vulnerabilidade grave de autorização em nível de objeto (BOLA/IDOR) no endpoint de intimações; e (3) inconsistência na preservação de estado da interface Flutter ao remover itens de listas dinâmicas.`,
      `Tecnicamente, os erros 502 decorrem do roteamento imediato do Service do Kubernetes para Pods cujo contexto Spring Boot ainda inicializa, além de possível encerramento abrupto sem Graceful Shutdown. Na camada de segurança, autenticar apenas a assinatura JWT garante identidade, mas não autorização; a ausência de validação de vínculo entre o sujeito do token e o processo configura Broken Object Level Authorization (OWASP API1/Top 10), violando o sigilo processual e a LGPD. No cliente Flutter, widgets são configurações imutáveis cuja correspondência com Elements e States ocorre por tipo e Key; sem identificador único estável, o framework reaproveita o State da posição anterior para o novo widget deslocado.`,
      `Para atingir deploy zero-downtime, deve-se configurar estratégia RollingUpdate (maxUnavailable: 0), habilitar Graceful Shutdown no Spring Boot (server.shutdown=graceful), e definir startupProbe (tolerando o aquecimento inicial), readinessProbe (/actuator/health/readiness, liberando tráfego apenas após carregar chaves JWK e conexões) e livenessProbe para recuperação de deadlocks. Na API Spring Security, é imperativo implementar autorização baseada em domínio (ex.: @PreAuthorize ou serviço de política de acesso) verificando no banco se o CPF/OAB extraído do JWT possui habilitação ativa no processo correspondente ao id informado, registrando auditoria de acesso negado. No Flutter, deve-se atribuir uma Key estável baseada no identificador único da intimação (como ValueKey(intimacao.id)) na raiz de cada card e preferir gerenciamento de estado imutável (BLoC/Riverpod) fora do widget de lista.`,
      `Conclui-se que a combinação de probes e desligamento gracioso no Kubernetes, autorização granular no servidor e uso correto de Keys no Flutter assegurará disponibilidade ininterrupta, proteção contra acesso não autorizado e integridade visual aos jurisdicionados.`
    ],
    rubricNotes: `Rubrica autoral sugerida (não oficial; 40 pts): Identificação dos 3 problemas em K8s, Segurança API e Flutter (10 pts); Fundamentação correta — lifecycle de Pods, BOLA/OWASP + LGPD, Widget/Element/State reconciliation (14 pts); Soluções aplicáveis — RollingUpdate + Startup/Readiness/Liveness + Graceful Shutdown, validação de vínculo JWT-recurso no backend, ValueKey estável/BLoC (12 pts); Clareza, coesão e aderência às 30 linhas (4 pts).`
  }
};

// =========================================================
// APPLICATION STATE (PERSISTED VIA notebookAppApi)
// =========================================================
let appState = {
  completedTopics: [],
  selectedTopicId: `arq-1`,
  quizAnswers: {},       // { q1: 'B', ... }
  quizOrder: [],
  quizOptionOrder: {},
  quizNotes: {},
  currentQuizDomain: `all`,
  currentQuizIdx: 0,
  essayCase: `case1`,
  essayDrafts: { case1: ``, case2: `` },
  essayRubric: { a: 0, b: 0, c: 0, d: 0 },
  checklists: {},
  calc: { modality: `pcd`, gerais: 12, especificos: 24, discursiva: 30 }
};

let currentDomainFilter = `Todos`;
let editalChartInstance = null;
let essayTimerSeconds = 3600;
let essayTimerInterval = null;
let essayMirrorVisible = false;

// =========================================================
// STATE PERSISTENCE HELPERS (notebookAppApi)
// =========================================================
async function loadPersistedState() {
  try {
    if (window.notebookAppApi && typeof window.notebookAppApi.getAppState === `function`) {
      const saved = await window.notebookAppApi.getAppState();
      if (saved && typeof saved === `object`) {
        if (Array.isArray(saved.completedTopics)) appState.completedTopics = saved.completedTopics;
        if (typeof saved.selectedTopicId === `string`) appState.selectedTopicId = saved.selectedTopicId;
        if (saved.quizAnswers && typeof saved.quizAnswers === `object`) appState.quizAnswers = saved.quizAnswers;
        if (Array.isArray(saved.quizOrder)) appState.quizOrder = saved.quizOrder;
        if (saved.quizOptionOrder && typeof saved.quizOptionOrder === `object`) appState.quizOptionOrder = saved.quizOptionOrder;
        if (saved.quizNotes && typeof saved.quizNotes === `object`) appState.quizNotes = saved.quizNotes;
        if (typeof saved.currentQuizDomain === `string`) appState.currentQuizDomain = saved.currentQuizDomain;
        if (typeof saved.currentQuizIdx === `number`) appState.currentQuizIdx = saved.currentQuizIdx;
        if (typeof saved.essayCase === `string` && ESSAY_CASES[saved.essayCase]) appState.essayCase = saved.essayCase;
        if (saved.essayDrafts && typeof saved.essayDrafts === `object`) {
          appState.essayDrafts = Object.assign({ case1: ``, case2: `` }, saved.essayDrafts);
        }
        if (saved.essayRubric && typeof saved.essayRubric === `object`) {
          appState.essayRubric = Object.assign({ a: 0, b: 0, c: 0, d: 0 }, saved.essayRubric);
        }
        if (saved.checklists && typeof saved.checklists === `object`) appState.checklists = saved.checklists;
        if (saved.calc && typeof saved.calc === `object`) {
          appState.calc = Object.assign({ modality: `pcd`, gerais: 12, especificos: 24, discursiva: 30 }, saved.calc);
        }
      }
    }
  } catch (e) {
    const statusEl = document.getElementById(`save-status`);
    if (statusEl) statusEl.textContent = `Modo sessão local`;
  }
}

async function saveState() {
  const statusEl = document.getElementById(`save-status`);
  try {
    if (window.notebookAppApi && typeof window.notebookAppApi.setAppState === `function`) {
      await window.notebookAppApi.setAppState(appState);
      if (statusEl) statusEl.textContent = `Progresso salvo`;
    }
  } catch (e) {
    if (statusEl) statusEl.textContent = `Erro ao sincronizar`;
  }
}

// =========================================================
// INITIALIZATION
// =========================================================
document.addEventListener(`DOMContentLoaded`, async function () {
  syncThemeToggle();
  await loadPersistedState();
  const quizRandomizationChanged = ensureQuizRandomization();

  initCalculatorFromState();
  initDomainChips();
  renderTrackList();
  renderTopicDetail(appState.selectedTopicId);
  renderQuizArea();
  initEssayFromState();
  restoreChecklistsFromState();
  updateAllKPIs();
  renderEditalChart();
  if (quizRandomizationChanged) await saveState();

  if (window.lucide && typeof window.lucide.createIcons === `function`) {
    window.lucide.createIcons();
  }
  if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === `function`) {
    window.notebookAppApi.notifyAppReady();
  }
});

// =========================================================
// KPI & CHART
// =========================================================
function updateAllKPIs() {
  // 1. Trilha
  const totalTopics = STUDY_TOPICS.length;
  const doneTopics = appState.completedTopics.length;
  const pctTrilha = Math.round((doneTopics / totalTopics) * 100);

  const kpiTrilhaVal = document.getElementById(`kpi-trilha-val`);
  const kpiTrilhaPct = document.getElementById(`kpi-trilha-pct`);
  const kpiTrilhaBar = document.getElementById(`kpi-trilha-bar`);
  if (kpiTrilhaVal) kpiTrilhaVal.textContent = `${doneTopics} / ${totalTopics}`;
  if (kpiTrilhaPct) kpiTrilhaPct.textContent = `${pctTrilha}%`;
  if (kpiTrilhaBar) {
    kpiTrilhaBar.style.width = `${pctTrilha}%`;
    kpiTrilhaBar.className = `progress-fill` + (pctTrilha >= 70 ? ` is-positive` : ``);
  }

  // 2. Quiz
  const totalQ = QUIZ_QUESTIONS.length;
  let answeredQ = 0;
  let correctQ = 0;
  QUIZ_QUESTIONS.forEach(function (q) {
    const ans = appState.quizAnswers[q.id];
    if (ans) {
      answeredQ += 1;
      if (ans === q.correct) correctQ += 1;
    }
  });
  const accPct = answeredQ > 0 ? Math.round((correctQ / answeredQ) * 100) : 0;

  const kpiQuizVal = document.getElementById(`kpi-quiz-val`);
  const kpiQuizBadge = document.getElementById(`kpi-quiz-badge`);
  const kpiQuizBar = document.getElementById(`kpi-quiz-bar`);
  const kpiQuizSub = document.getElementById(`kpi-quiz-sub`);
  const scorePill = document.getElementById(`quiz-score-pill`);

  if (kpiQuizVal) kpiQuizVal.textContent = `${correctQ} / ${totalQ}`;
  if (scorePill) scorePill.textContent = `${answeredQ}/${totalQ} respondidas (${correctQ} acertos)`;
  if (kpiQuizBar) {
    kpiQuizBar.style.width = `${answeredQ > 0 ? accPct : 0}%`;
    kpiQuizBar.className = `progress-fill` + (accPct >= 80 ? ` is-positive` : accPct >= 60 ? ` is-warning` : ``);
  }
  if (kpiQuizBadge) {
    if (answeredQ === 0) {
      kpiQuizBadge.textContent = `Sem tentativas`;
      kpiQuizBadge.className = `tag tag-slate`;
    } else if (accPct >= 80) {
      kpiQuizBadge.textContent = `${accPct}% de acertos no treino`;
      kpiQuizBadge.className = `tag tag-green`;
    } else if (accPct >= 60) {
      kpiQuizBadge.textContent = `${accPct}% de acertos no treino`;
      kpiQuizBadge.className = `tag tag-amber`;
    } else {
      kpiQuizBadge.textContent = `${accPct}% de acertos no treino`;
      kpiQuizBadge.className = `tag tag-slate`;
    }
  }
  if (kpiQuizSub) {
    kpiQuizSub.textContent = answeredQ > 0
      ? `${answeredQ} respondidas • este treino não reproduz o corte da prova de 60 questões`
      : `Treino autoral de ${totalQ} questões; corte oficial é calculado sobre 60`;
  }

  // 3. Discursiva
  const draft = (appState.essayDrafts[appState.essayCase] || ``);
  const estLines = estimateLines(draft);
  const rTotal = Number(appState.essayRubric.a || 0) + Number(appState.essayRubric.b || 0) + Number(appState.essayRubric.c || 0) + Number(appState.essayRubric.d || 0);
  const kpiEssayVal = document.getElementById(`kpi-essay-val`);
  const kpiEssayBadge = document.getElementById(`kpi-essay-badge`);
  const kpiEssayBar = document.getElementById(`kpi-essay-bar`);
  if (kpiEssayVal) kpiEssayVal.textContent = rTotal > 0 ? `${rTotal.toFixed(1).replace(`.`, `,`)} / 40` : `— / 40`;
  if (kpiEssayBadge) {
    kpiEssayBadge.textContent = `${estLines} / 30 linhas`;
    kpiEssayBadge.className = `tag ` + (estLines > 30 ? `tag-red` : estLines > 0 ? `tag-green` : `tag-slate`);
  }
  if (kpiEssayBar) {
    const ePct = Math.min(100, Math.round((rTotal / 40) * 100));
    kpiEssayBar.style.width = `${ePct}%`;
    kpiEssayBar.className = `progress-fill` + (rTotal >= 28 ? ` is-positive` : ``);
  }
}

function renderEditalChart() {
  const canvas = document.getElementById(`editalChart`);
  if (!canvas || typeof Chart === `undefined`) return;

  const styles = getComputedStyle(document.documentElement);
  const c1 = styles.getPropertyValue(`--data-1`).trim();
  const c2 = styles.getPropertyValue(`--data-2`).trim();
  const c3 = styles.getPropertyValue(`--data-3`).trim();
  const c4 = styles.getPropertyValue(`--data-4`).trim();
  const cCtx = styles.getPropertyValue(`--data-context`).trim();
  const cText = styles.getPropertyValue(`--on-surface-variant`).trim();
  const cGrid = styles.getPropertyValue(`--outline-variant`).trim();
  const fontMono = styles.getPropertyValue(`--font-label`).trim();

  if (editalChartInstance) {
    editalChartInstance.destroy();
  }

  editalChartInstance = new Chart(canvas, {
    type: `bar`,
    data: {
      labels: [
        `Específicos TI`,
        `Discursiva (Caso)`,
        `Língua Portuguesa`,
        `Raciocínio Lógico`
      ],
      datasets: [{
        label: `Pontuação Máxima (de 100 pts)`,
        data: [40, 40, 10, 10],
        backgroundColor: [c1, c2, c3, c4],
        borderRadius: 2,
        barThickness: 24
      }]
    },
    options: {
      indexAxis: `y`,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) { return `${ctx.parsed.x} pontos (${ctx.parsed.x}% do certame)`; }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          max: 45,
          grid: { color: cGrid },
          ticks: {
            color: cText,
            font: { family: fontMono, size: 11 },
            callback: function (v) { return `${v} pts`; }
          }
        },
        y: {
          grid: { display: false },
          ticks: {
            color: cText,
            font: { family: fontMono, size: 11 }
          }
        }
      }
    }
  });
}

// =========================================================
// SCORE CALCULATOR
// =========================================================
function initCalculatorFromState() {
  const sel = document.getElementById(`calc-modality`);
  const sGer = document.getElementById(`slider-gerais`);
  const sEsp = document.getElementById(`slider-especificos`);
  const sDis = document.getElementById(`slider-discursiva`);
  if (sel) sel.value = appState.calc.modality;
  if (sGer) sGer.value = appState.calc.gerais;
  if (sEsp) sEsp.value = appState.calc.especificos;
  if (sDis) sDis.value = appState.calc.discursiva;
  updateScoreCalculator(false);
}

function updateScoreCalculator(persist) {
  if (persist === undefined) persist = true;
  const sel = document.getElementById(`calc-modality`);
  const sGer = document.getElementById(`slider-gerais`);
  const sEsp = document.getElementById(`slider-especificos`);
  const sDis = document.getElementById(`slider-discursiva`);
  if (!sel || !sGer || !sEsp || !sDis) return;

  const modality = sel.value;
  const gerais = parseInt(sGer.value, 10) || 0;
  const esp = parseInt(sEsp.value, 10) || 0;
  const disc = parseInt(sDis.value, 10) || 0;

  appState.calc = { modality: modality, gerais: gerais, especificos: esp, discursiva: disc };

  const vGer = document.getElementById(`val-gerais`);
  const vEsp = document.getElementById(`val-especificos`);
  const vDis = document.getElementById(`val-discursiva`);
  if (vGer) vGer.textContent = `${gerais} / 20 pts`;
  if (vEsp) vEsp.textContent = `${esp} / 40 pts`;
  if (vDis) vDis.textContent = `${disc} / 40 pts`;

  const objTotal = gerais + esp;
  const objPct = ((objTotal / 60) * 100).toFixed(1).replace(`.`, `,`);
  const minRequired = modality === `pcd` ? 29 : 36;
  const minPctLabel = modality === `pcd` ? `28,8 pts teóricos / 29 acertos` : `60% (36 pts)`;
  const minDiscRequired = modality === `pcd` ? 19.2 : 24;
  const minDiscLabel = modality === `pcd` ? `19,2/40` : `24/40`;
  const passedObj = objTotal >= minRequired;
  const passedDisc = disc >= minDiscRequired;
  const finalTotal = objTotal + disc;

  const modeTag = document.getElementById(`calc-mode-tag`);
  if (modeTag) modeTag.textContent = modality === `pcd` ? `Reservas (28,8/60)` : `Ampla (60%)`;

  const objEl = document.getElementById(`calc-obj-total`);
  if (objEl) objEl.textContent = `${objTotal} / 60 (${objPct}%)`;

  const statusEl = document.getElementById(`calc-obj-status`);
  if (statusEl) {
    if (!passedObj) {
      statusEl.textContent = `Objetiva abaixo do mínimo (${minPctLabel})`;
      statusEl.className = `tag tag-red`;
    } else if (!passedDisc) {
      statusEl.textContent = `Objetiva atingida; discursiva abaixo de ${minDiscLabel}`;
      statusEl.className = `tag tag-amber`;
    } else {
      statusEl.textContent = `Mínimos das duas etapas atingidos`;
      statusEl.className = `tag tag-green`;
    }
  }

  const finalEl = document.getElementById(`calc-final-total`);
  if (finalEl) finalEl.textContent = `${finalTotal} / 100`;

  const adviceEl = document.getElementById(`calc-advice`);
  if (adviceEl) {
    if (!passedObj) {
      const diff = minRequired - objTotal;
      adviceEl.textContent = `Faltam ${diff} questão(ões) na objetiva para atingir o piso de ${minPctLabel}. Priorize as 40 de TI para ganhar margem.`;
    } else if (!passedDisc) {
      adviceEl.textContent = `A objetiva atingiu o mínimo. Eleve a discursiva até ${minDiscLabel}; a nota mínima também se aplica às vagas reservadas, com o redutor previsto no edital.`;
    } else {
      adviceEl.textContent = modality === `pcd`
        ? `Os mínimos de objetiva e discursiva foram atingidos. A correção da discursiva não tem limite quantitativo para candidatos de vagas reservadas aprovados na objetiva.`
        : `Os mínimos de 36/60 na objetiva e 24/40 na discursiva foram atingidos; a classificação depende da soma das notas e dos demais critérios do edital.`;
    }
  }

  if (persist) saveState();
}

function applyPersonalStudyGoal() {
  const sGer = document.getElementById(`slider-gerais`);
  const sEsp = document.getElementById(`slider-especificos`);
  const sDis = document.getElementById(`slider-discursiva`);
  if (!sGer || !sEsp || !sDis) return;
  sGer.value = 16;
  sEsp.value = 34;
  sDis.value = 40;
  updateScoreCalculator();
}

// =========================================================
// PILLAR 2: STUDY TRACK
// =========================================================
function initDomainChips() {
  const container = document.getElementById(`trilha-domain-chips`);
  if (!container) return;
  const domains = [`Todos`, `Arquitetura & System Design`, `Java & Spring Boot`, `Flutter & Mobile`, `Bancos de Dados & SQL`, `DevOps & Segurança`, `Normas CNJ: PDPJ-Br & MNI`, `Conhecimentos Gerais FGV`, `Algoritmos & Programação`, `Engenharia & Qualidade`, `Interface & Acessibilidade`];

  container.innerHTML = domains.map(function (d) {
    const active = d === currentDomainFilter ? ` is-active` : ``;
    return `<button type="button" class="chip-btn${active}" onclick="setDomainFilter('${d}')">${d}</button>`;
  }).join(``);
}

function setDomainFilter(domain) {
  currentDomainFilter = domain;
  initDomainChips();
  renderTrackList();
}

function renderTrackList() {
  const listEl = document.getElementById(`trilha-list`);
  const searchEl = document.getElementById(`trilha-search`);
  const prioEl = document.getElementById(`trilha-priority`);
  const countEl = document.getElementById(`trilha-filter-count`);
  if (!listEl) return;

  const query = searchEl ? searchEl.value.trim().toLowerCase() : ``;
  const prioFilter = prioEl ? prioEl.value : `all`;

  const filtered = STUDY_TOPICS.filter(function (t) {
    if (currentDomainFilter !== `Todos` && t.domain !== currentDomainFilter) return false;
    const isDone = appState.completedTopics.indexOf(t.id) !== -1;
    if (prioFilter === `alta` && t.priority !== `alta`) return false;
    if (prioFilter === `pendente` && isDone) return false;
    if (prioFilter === `concluido` && !isDone) return false;
    if (query) {
      const hay = `${t.title} ${t.domain} ${t.summary} ${t.fgvFocus}`.toLowerCase();
      if (hay.indexOf(query) === -1) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} de ${STUDY_TOPICS.length} tópicos`;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="figure-card"><p style="color:var(--on-surface-variant);">Nenhum tópico encontrado com os filtros atuais. Limpe a busca ou altere o domínio.</p></div>`;
    return;
  }

  listEl.innerHTML = filtered.map(function (t) {
    const isDone = appState.completedTopics.indexOf(t.id) !== -1;
    const isSel = appState.selectedTopicId === t.id;
    const cls = `topic-item` + (isSel ? ` is-selected` : ``) + (isDone ? ` is-done` : ``);
    const prioBadge = t.priority === `alta`
      ? `<span class="tag tag-amber">Alta Prioridade</span>`
      : `<span class="tag tag-slate">Média</span>`;

    return `
      <div class="${cls}" role="listitem" onclick="selectTopic('${t.id}')">
        <input type="checkbox" class="topic-checkbox" ${isDone ? `checked` : ``}
          aria-label="Marcar ${t.title} como concluído"
          onclick="event.stopPropagation(); toggleTopicDone('${t.id}')">
        <div style="flex:1;">
          <div class="topic-title">${t.title}</div>
          <div class="topic-meta">
            <span class="tag tag-slate">${t.domain}</span>
            ${prioBadge}
            ${isDone ? `<span class="tag tag-green">Concluído</span>` : ``}
          </div>
        </div>
      </div>
    `;
  }).join(``);
}

function selectTopic(topicId) {
  appState.selectedTopicId = topicId;
  renderTrackList();
  renderTopicDetail(topicId);
  saveState();
}

function toggleTopicDone(topicId) {
  const idx = appState.completedTopics.indexOf(topicId);
  if (idx === -1) {
    appState.completedTopics.push(topicId);
  } else {
    appState.completedTopics.splice(idx, 1);
  }
  renderTrackList();
  renderTopicDetail(appState.selectedTopicId);
  updateAllKPIs();
  saveState();
}

function renderTopicDetail(topicId) {
  const detailEl = document.getElementById(`trilha-detail`);
  if (!detailEl) return;
  const topic = STUDY_TOPICS.find(function (t) { return t.id === topicId; }) || STUDY_TOPICS[0];
  if (!topic) return;

  const isDone = appState.completedTopics.indexOf(topic.id) !== -1;
  const checklistHtml = topic.checklist.map(function (c) {
    return `<li style="margin-bottom:var(--space-xs);">${c}</li>`;
  }).join(``);

  detailEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:var(--space-sm); margin-bottom:var(--space-sm);">
      <div>
        <span class="tag tag-slate">${topic.domain}</span>
        <span class="tag ${topic.priority === `alta` ? `tag-amber` : `tag-slate`}" style="margin-left:var(--space-xs);">Prioridade ${topic.priority}</span>
      </div>
      <button type="button" class="btn ${isDone ? `btn-secondary` : `btn-primary`} btn-sm" onclick="toggleTopicDone('${topic.id}')">
        ${isDone ? `Concluído (Desmarcar)` : `Marcar como Concluído`}
      </button>
    </div>

    <h3 style="margin-bottom: var(--space-sm);">${topic.title}</h3>

    <div class="aside-box" style="margin-bottom: var(--space-md); border-radius: var(--rounded); padding: var(--space-sm) var(--space-md);">
      <div class="kpi-label" style="color:var(--tertiary); margin-bottom:var(--space-xs);">Foco &amp; Pegadinha Clássica FGV</div>
      <p style="font-size:0.875rem;">${topic.fgvFocus}</p>
    </div>

    <div class="kpi-label" style="margin-bottom:var(--space-xs);">Síntese Técnica para Prova</div>
    <p style="font-size:0.9375rem; margin-bottom:var(--space-md);">${topic.summary}</p>

    <div class="kpi-label">Referência Rápida / Pseudocódigo</div>
    <pre class="detail-code-block"><code>${escapeHtml(topic.code)}</code></pre>

    <div style="margin-top:var(--space-md);">
      <div class="kpi-label" style="margin-bottom:var(--space-xs);">Pontos de Verificação na Revisão</div>
      <ul style="margin:0; padding-left:1.25rem; font-size:0.875rem; color:var(--on-surface-variant);">
        ${checklistHtml}
      </ul>
    </div>
  `;
}

// =========================================================
// PILLAR 3: FGV INTERACTIVE QUIZ
// =========================================================
function shuffleArray(items) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporary = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temporary;
  }
  return shuffled;
}

function sameSequence(first, second) {
  return Array.isArray(first) && Array.isArray(second) && first.length === second.length
    && first.every(function (value, index) { return value === second[index]; });
}

function isPermutation(candidate, source) {
  return Array.isArray(candidate)
    && candidate.length === source.length
    && new Set(candidate).size === source.length
    && candidate.every(function (value) { return source.includes(value); });
}

function shuffleDifferent(items, previous) {
  const shuffled = shuffleArray(items);
  if (shuffled.length > 1 && sameSequence(shuffled, previous)) {
    const first = shuffled[0];
    shuffled[0] = shuffled[1];
    shuffled[1] = first;
  }
  return shuffled;
}

function ensureQuizRandomization(forceNew) {
  let changed = false;
  const questionIds = QUIZ_QUESTIONS.map(function (q) { return q.id; });
  if (forceNew || !isPermutation(appState.quizOrder, questionIds)) {
    appState.quizOrder = shuffleDifferent(questionIds, appState.quizOrder);
    changed = true;
  }

  if (!appState.quizOptionOrder || typeof appState.quizOptionOrder !== `object` || Array.isArray(appState.quizOptionOrder)) {
    appState.quizOptionOrder = {};
    changed = true;
  }
  QUIZ_QUESTIONS.forEach(function (q) {
    const sourceLetters = q.options.map(function (option) { return option.letter; });
    const previous = appState.quizOptionOrder[q.id];
    if (forceNew || !isPermutation(previous, sourceLetters)) {
      appState.quizOptionOrder[q.id] = shuffleDifferent(sourceLetters, previous);
      changed = true;
    }
  });
  return changed;
}

function getRandomizedQuizQuestions() {
  ensureQuizRandomization();
  const questionsById = new Map(QUIZ_QUESTIONS.map(function (q) { return [q.id, q]; }));
  return appState.quizOrder.map(function (id) { return questionsById.get(id); }).filter(Boolean);
}

function getPresentedQuizOptions(question) {
  ensureQuizRandomization();
  const optionsByLetter = new Map(question.options.map(function (option) { return [option.letter, option]; }));
  const order = appState.quizOptionOrder[question.id];
  return order.map(function (originalLetter, index) {
    const option = optionsByLetter.get(originalLetter);
    if (!option) return null;
    return {
      originalLetter: originalLetter,
      displayLetter: String.fromCharCode(65 + index),
      text: option.text
    };
  }).filter(Boolean);
}

function getDisplayedQuizLetter(question, originalLetter) {
  const order = appState.quizOptionOrder[question.id] || [];
  const index = order.indexOf(originalLetter);
  return index >= 0 ? String.fromCharCode(65 + index) : originalLetter;
}

function getFilteredQuizList() {
  const randomizedQuestions = getRandomizedQuizQuestions();
  if (appState.currentQuizDomain === `all`) return randomizedQuestions;
  if (appState.currentQuizDomain === `gerais`) {
    return randomizedQuestions.filter(function (q) { return q.domain === `Português` || q.domain === `RLM`; });
  }
  if (appState.currentQuizDomain === `ti`) {
    return randomizedQuestions.filter(function (q) { return q.domain !== `Português` && q.domain !== `RLM`; });
  }
  return randomizedQuestions.filter(function (q) { return q.domain === appState.currentQuizDomain; });
}

function filterQuizQuestions() {
  const sel = document.getElementById(`quiz-domain-filter`);
  if (!sel) return;
  appState.currentQuizDomain = sel.value;
  appState.currentQuizIdx = 0;
  renderQuizArea();
  saveState();
}

function stepQuiz(delta) {
  const list = getFilteredQuizList();
  if (list.length === 0) return;
  const next = appState.currentQuizIdx + delta;
  if (next >= 0 && next < list.length) {
    appState.currentQuizIdx = next;
    renderQuizArea();
    saveState();
  }
}

function jumpToQuizIndex(idx) {
  const list = getFilteredQuizList();
  if (idx >= 0 && idx < list.length) {
    appState.currentQuizIdx = idx;
    renderQuizArea();
    saveState();
  }
}

function answerQuizQuestion(qId, letter) {
  if (appState.quizAnswers[qId]) return; // already answered
  appState.quizAnswers[qId] = letter;
  renderQuizArea();
  updateAllKPIs();
  saveState();
}

let quizNoteSaveTimer = null;
function saveQuizErrorNote(qId, value) {
  appState.quizNotes[qId] = value;
  if (quizNoteSaveTimer) window.clearTimeout(quizNoteSaveTimer);
  quizNoteSaveTimer = window.setTimeout(function () { saveState(); }, 500);
}

function handleResetQuiz(btn) {
  if (btn.dataset.armed !== `true`) {
    btn.dataset.armed = `true`;
    btn.textContent = `Confirmar novo sorteio`;
    return;
  }
  btn.dataset.armed = `false`;
  btn.textContent = `Sortear novas questões`;
  appState.quizAnswers = {};
  appState.quizNotes = {};
  appState.currentQuizIdx = 0;
  ensureQuizRandomization(true);
  renderQuizArea();
  updateAllKPIs();
  saveState();
}

function renderQuizArea() {
  const sel = document.getElementById(`quiz-domain-filter`);
  if (sel) sel.value = appState.currentQuizDomain;

  const list = getFilteredQuizList();
  const navGrid = document.getElementById(`quiz-nav-grid`);
  const card = document.getElementById(`quiz-card`);
  const prevBtn = document.getElementById(`btn-quiz-prev`);
  const nextBtn = document.getElementById(`btn-quiz-next`);

  if (!navGrid || !card) return;

  if (appState.currentQuizIdx >= list.length) appState.currentQuizIdx = 0;

  navGrid.innerHTML = list.map(function (q, i) {
    const ans = appState.quizAnswers[q.id];
    let cls = `q-num-btn`;
    if (i === appState.currentQuizIdx) cls += ` is-current`;
    if (ans) {
      cls += (ans === q.correct) ? ` is-correct` : ` is-wrong`;
    }
    const numStr = (i + 1) < 10 ? `0${i + 1}` : `${i + 1}`;
    return `<button type="button" class="${cls}" onclick="jumpToQuizIndex(${i})">${numStr}</button>`;
  }).join(``);

  const q = list[appState.currentQuizIdx];
  if (!q) {
    card.innerHTML = `<p>Nenhuma questão disponível neste filtro.</p>`;
    return;
  }

  if (prevBtn) prevBtn.disabled = appState.currentQuizIdx === 0;
  if (nextBtn) nextBtn.disabled = appState.currentQuizIdx >= list.length - 1;

  const userAns = appState.quizAnswers[q.id];
  const isAnswered = Boolean(userAns);
  const presentedOptions = getPresentedQuizOptions(q);
  const userDisplayLetter = userAns ? getDisplayedQuizLetter(q, userAns) : ``;

  const optionsHtml = presentedOptions.map(function (opt) {
    let optCls = `option-btn`;
    if (isAnswered) {
      if (opt.originalLetter === q.correct) {
        optCls += ` is-correct-answer`;
      } else if (opt.originalLetter === userAns && userAns !== q.correct) {
        optCls += ` is-wrong-answer`;
      }
    }
    return `
      <button type="button" class="${optCls}" ${isAnswered ? `disabled` : ``} onclick="answerQuizQuestion('${q.id}', '${opt.originalLetter}')">
        <span class="option-letter">${opt.displayLetter})</span>
        <span>${opt.text}</span>
      </button>
    `;
  }).join(``);

  let feedbackHtml = ``;
  if (isAnswered) {
    const isRight = userAns === q.correct;
    feedbackHtml = `
      <div class="feedback-box ${isRight ? `is-correct` : `is-wrong`}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xs);">
          <strong style="color:${isRight ? `var(--positive)` : `var(--error)`};">
            ${isRight ? `Resposta Correta (${getDisplayedQuizLetter(q, q.correct)})` : `Incorreta — Você marcou (${userDisplayLetter}) • Gabarito: (${getDisplayedQuizLetter(q, q.correct)})`}
          </strong>
          <span class="tag ${isRight ? `tag-green` : `tag-red`}">${isRight ? `+1 ponto` : `0 ponto`}</span>
        </div>
        <p style="font-size:0.9375rem;">${q.explanation}</p>
        ${!isRight ? `<label class="quiz-error-note-label" for="quiz-note-${q.id}">O que te confundiu? Registre uma pista curta para revisar depois.</label><textarea class="textarea-control quiz-error-note" id="quiz-note-${q.id}" rows="2" placeholder="Ex.: confundi INNER JOIN com LEFT JOIN" oninput="saveQuizErrorNote('${q.id}', this.value)">${escapeHtml(appState.quizNotes[q.id] || ``)}</textarea>` : ``}
      </div>
    `;
  }

  card.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-sm); margin-bottom:var(--space-md);">
      <span class="tag tag-slate">${q.topicTag}</span>
      <span class="index-num">Questão ${appState.currentQuizIdx + 1} de ${list.length}</span>
    </div>
    <p style="font-size:1rem; font-weight:500; white-space:pre-line;">${q.stem}</p>
    <div class="option-list">${optionsHtml}</div>
    ${feedbackHtml}
  `;
}

// =========================================================
// PILLAR 4: ESSAY SIMULATOR (30 LINES)
// =========================================================
function initEssayFromState() {
  const sel = document.getElementById(`essay-case-select`);
  const editor = document.getElementById(`essay-editor`);
  const rA = document.getElementById(`rubric-a`);
  const rB = document.getElementById(`rubric-b`);
  const rC = document.getElementById(`rubric-c`);
  const rD = document.getElementById(`rubric-d`);

  if (sel) sel.value = appState.essayCase;
  if (editor) editor.value = appState.essayDrafts[appState.essayCase] || ``;
  if (rA) rA.value = appState.essayRubric.a || 0;
  if (rB) rB.value = appState.essayRubric.b || 0;
  if (rC) rC.value = appState.essayRubric.c || 0;
  if (rD) rD.value = appState.essayRubric.d || 0;

  renderEssayPrompt();
  updateEssayMetrics();
  updateRubricTotal(false);
}

function switchEssayCase() {
  const sel = document.getElementById(`essay-case-select`);
  const editor = document.getElementById(`essay-editor`);
  if (!sel) return;
  appState.essayCase = sel.value;
  if (editor) editor.value = appState.essayDrafts[appState.essayCase] || ``;
  renderEssayPrompt();
  updateEssayMetrics();
  if (essayMirrorVisible) renderModelAnswer();
  updateAllKPIs();
  saveState();
}

function renderEssayPrompt() {
  const box = document.getElementById(`essay-prompt-box`);
  if (!box) return;
  const c = ESSAY_CASES[appState.essayCase] || ESSAY_CASES.case1;
  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-sm); margin-bottom:var(--space-sm);">
      <h3>${c.title}</h3>
      <span class="tag tag-gold">40 Pontos • Máx. 30 Linhas</span>
    </div>
    <p style="font-size:0.9375rem; margin-bottom:var(--space-sm);">${c.context}</p>
    <div class="aside-box" style="border-radius:var(--rounded); padding:var(--space-sm) var(--space-md);">
      <div class="kpi-label" style="color:var(--secondary); margin-bottom:var(--space-xs);">Comando da Questão (Padrão FGV)</div>
      <p style="font-size:0.875rem; font-weight:600;">${c.prompt}</p>
    </div>
  `;
}

function estimateLines(text) {
  if (!text || !text.trim()) return 0;
  const paragraphs = text.split(`\n`);
  let lines = 0;
  paragraphs.forEach(function (p) {
    if (p.length === 0) {
      lines += 1;
    } else {
      lines += Math.ceil(p.length / 78);
    }
  });
  return lines;
}

function updateEssayMetrics() {
  const editor = document.getElementById(`essay-editor`);
  const lineEl = document.getElementById(`essay-line-count`);
  const wordEl = document.getElementById(`essay-word-count`);
  const statusEl = document.getElementById(`essay-line-status`);
  if (!editor || !lineEl || !wordEl || !statusEl) return;

  const text = editor.value;
  const lines = estimateLines(text);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;

  lineEl.textContent = `${lines} / 30 linhas estimadas`;
  wordEl.textContent = `${words} palavras • ${chars} caracteres`;

  if (lines === 0) {
    statusEl.textContent = `Aguardando rascunho`;
    statusEl.className = `tag tag-slate`;
  } else if (lines <= 26) {
    statusEl.textContent = `Espaço disponível (${30 - lines} linhas)`;
    statusEl.className = `tag tag-green`;
  } else if (lines <= 30) {
    statusEl.textContent = `Faixa ideal (27–30 linhas)`;
    statusEl.className = `tag tag-amber`;
  } else {
    statusEl.textContent = `Excedeu 30 linhas (+${lines - 30})`;
    statusEl.className = `tag tag-red`;
  }
}

function onEssayInput() {
  const editor = document.getElementById(`essay-editor`);
  if (!editor) return;
  appState.essayDrafts[appState.essayCase] = editor.value;
  updateEssayMetrics();
  updateAllKPIs();
  saveState();
  const msg = document.getElementById(`essay-saved-msg`);
  if (msg) msg.textContent = `Rascunho salvo`;
}

function handleClearEssay(btn) {
  if (btn.dataset.armed !== `true`) {
    btn.dataset.armed = `true`;
    btn.textContent = `Confirmar Limpeza`;
    return;
  }
  btn.dataset.armed = `false`;
  btn.textContent = `Limpar Rascunho`;
  const editor = document.getElementById(`essay-editor`);
  if (editor) editor.value = ``;
  appState.essayDrafts[appState.essayCase] = ``;
  updateEssayMetrics();
  updateAllKPIs();
  saveState();
}

function toggleModelAnswer() {
  const container = document.getElementById(`essay-mirror-container`);
  const lbl = document.getElementById(`btn-mirror-label`);
  if (!container) return;
  essayMirrorVisible = !essayMirrorVisible;
  if (essayMirrorVisible) {
    renderModelAnswer();
    container.style.display = `block`;
    if (lbl) lbl.textContent = `Ocultar Espelho Comentado`;
  } else {
    container.style.display = `none`;
    if (lbl) lbl.textContent = `Revelar Espelho Comentado (40 pts)`;
  }
}

function renderModelAnswer() {
  const container = document.getElementById(`essay-mirror-container`);
  if (!container) return;
  const c = ESSAY_CASES[appState.essayCase] || ESSAY_CASES.case1;
  const parasHtml = c.modelParagraphs.map(function (p, idx) {
    const labels = [`1. Diagnóstico (Linhas 1–5)`, `2. Fundamentação (Linhas 6–14)`, `3. Proposta de Solução (Linhas 15–26)`, `4. Conclusão (Linhas 27–30)`];
    return `
      <div style="margin-bottom:var(--space-md);">
        <div class="kpi-label" style="color:var(--secondary); margin-bottom:var(--space-xs);">${labels[idx]}</div>
        <p style="font-size:0.9375rem;">${p}</p>
      </div>
    `;
  }).join(``);

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-sm); margin-bottom:var(--space-md);">
      <h3>Espelho de Resposta Comentado — ${c.title}</h3>
      <span class="tag tag-green">Material autoral de treino</span>
    </div>
    <div class="model-answer-box">${parasHtml}</div>
    <div class="aside-box" style="margin-top:var(--space-md); border-radius:var(--rounded);">
      <div class="kpi-label" style="color:var(--tertiary); margin-bottom:var(--space-xs);">Rubrica de treino sugerida — divisão autoral, não publicada no edital</div>
      <p style="font-size:0.875rem;">${c.rubricNotes}</p>
    </div>
  `;
}

function updateRubricTotal(persist) {
  if (persist === undefined) persist = true;
  const rA = document.getElementById(`rubric-a`);
  const rB = document.getElementById(`rubric-b`);
  const rC = document.getElementById(`rubric-c`);
  const rD = document.getElementById(`rubric-d`);
  const disp = document.getElementById(`rubric-total-display`);
  if (!rA || !rB || !rC || !rD || !disp) return;

  const clamp = function (val, max) {
    const n = parseFloat(val);
    if (isNaN(n) || n < 0) return 0;
    return n > max ? max : n;
  };

  const a = clamp(rA.value, 10);
  const b = clamp(rB.value, 14);
  const c = clamp(rC.value, 12);
  const d = clamp(rD.value, 4);

  appState.essayRubric = { a: a, b: b, c: c, d: d };
  const total = a + b + c + d;
  disp.textContent = `${total.toFixed(1).replace(`.`, `,`)} / 40`;

  updateAllKPIs();
  if (persist) saveState();
}

// Timer
function toggleEssayTimer() {
  const btn = document.getElementById(`btn-timer-toggle`);
  if (essayTimerInterval) {
    clearInterval(essayTimerInterval);
    essayTimerInterval = null;
    if (btn) btn.textContent = `Retomar Cronômetro`;
    return;
  }
  if (btn) btn.textContent = `Pausar Cronômetro`;
  essayTimerInterval = setInterval(function () {
    if (essayTimerSeconds > 0) {
      essayTimerSeconds -= 1;
      updateEssayTimerUI();
    } else {
      clearInterval(essayTimerInterval);
      essayTimerInterval = null;
      if (btn) btn.textContent = `Tempo Esgotado`;
    }
  }, 1000);
}

function resetEssayTimer() {
  if (essayTimerInterval) {
    clearInterval(essayTimerInterval);
    essayTimerInterval = null;
  }
  essayTimerSeconds = 3600;
  const btn = document.getElementById(`btn-timer-toggle`);
  if (btn) btn.textContent = `Iniciar Cronômetro`;
  updateEssayTimerUI();
}

function updateEssayTimerUI() {
  const el = document.getElementById(`essay-timer-display`);
  if (!el) return;
  const m = Math.floor(essayTimerSeconds / 60);
  const s = essayTimerSeconds % 60;
  const mm = m < 10 ? `0${m}` : `${m}`;
  const ss = s < 10 ? `0${s}` : `${s}`;
  el.textContent = `${mm}:${ss}`;
  if (essayTimerSeconds <= 300) {
    el.className = `tag tag-red`;
  } else if (essayTimerSeconds <= 900) {
    el.className = `tag tag-amber`;
  } else {
    el.className = `tag tag-slate`;
  }
}

// =========================================================
// CHECKLISTS (ANTI-ZERO & PCD)
// =========================================================
function saveChecklistState() {
  const boxes = document.querySelectorAll(`input[type="checkbox"][data-check]`);
  boxes.forEach(function (box) {
    const key = box.getAttribute(`data-check`);
    if (key) appState.checklists[key] = box.checked;
  });
  saveState();
}

function restoreChecklistsFromState() {
  const boxes = document.querySelectorAll(`input[type="checkbox"][data-check]`);
  boxes.forEach(function (box) {
    const key = box.getAttribute(`data-check`);
    if (key && typeof appState.checklists[key] === `boolean`) {
      box.checked = appState.checklists[key];
    }
  });
}

// =========================================================
// EXPORT & GLOBAL RESET
// =========================================================
function exportProgressReport() {
  const done = appState.completedTopics.length;
  const totalQ = QUIZ_QUESTIONS.length;
  let answeredQ = 0;
  let correctQ = 0;
  QUIZ_QUESTIONS.forEach(function (q) {
    if (appState.quizAnswers[q.id]) {
      answeredQ += 1;
      if (appState.quizAnswers[q.id] === q.correct) correctQ += 1;
    }
  });
  const rTotal = Number(appState.essayRubric.a || 0) + Number(appState.essayRubric.b || 0) + Number(appState.essayRubric.c || 0) + Number(appState.essayRubric.d || 0);
  const errorNotes = QUIZ_QUESTIONS.filter(function (q) { return appState.quizNotes[q.id]; }).map(function (q) {
    return `- ${q.topicTag}: ${appState.quizNotes[q.id]}`;
  });
  const lines = [
    `RELATÓRIO DE PREPARAÇÃO — CONCURSO TJPB 2026 (BANCA FGV)`,
    `Cargo: Analista Judiciário — Desenvolvimento de Sistemas`,
    `==========================================================`,
    `1. TRILHA DE ESTUDOS: ${done} de ${STUDY_TOPICS.length} tópicos concluídos (${Math.round((done / STUDY_TOPICS.length) * 100)}%)`,
    `2. SIMULADO FGV: ${correctQ} acertos em ${answeredQ} respondidas (Total caderno: ${totalQ})`,
    `   - Cortes oficiais: ampla 36/60; vagas reservadas 28,8/60 (mínimo prático 29 acertos).`,
    `3. DISCURSIVA (ESTUDO DE CASO): Autoavaliação ${rTotal.toFixed(1)} / 40 pontos`,
    `   - Linhas no rascunho atual (${appState.essayCase}): ${estimateLines(appState.essayDrafts[appState.essayCase] || ``)} / 30`,
    `4. PISTAS DOS ERROS PARA REVISAR:`,
    ...(errorNotes.length ? errorNotes : [`(Nenhuma anotação registrada no simulado)`]),
    ``,
    `RASCUNHO DISCURSIVO ATUAL:`,
    `----------------------------------------------------------`,
    appState.essayDrafts[appState.essayCase] || `(Sem rascunho redigido)`
  ].join(`\n`);

  if (window.notebookAppApi && typeof window.notebookAppApi.triggerFileDownload === `function`) {
    window.notebookAppApi.triggerFileDownload({
      content: lines,
      contentType: `text/plain`,
      encoding: `UTF-8`,
      filename: `relatorio-estudos-tjpb-2026.txt`
    });
  }
}

function handleResetAll(btn) {
  if (btn.dataset.armed !== `true`) {
    btn.dataset.armed = `true`;
    btn.textContent = `Clique novamente p/ confirmar`;
    return;
  }
  btn.dataset.armed = `false`;
  btn.innerHTML = `<i data-lucide="rotate-ccw" aria-hidden="true"></i> Resetar Dados`;

  appState = {
    completedTopics: [],
    selectedTopicId: `arq-1`,
    quizAnswers: {},
    quizOrder: [],
    quizOptionOrder: {},
    quizNotes: {},
    currentQuizDomain: `all`,
    currentQuizIdx: 0,
    essayCase: `case1`,
    essayDrafts: { case1: ``, case2: `` },
    essayRubric: { a: 0, b: 0, c: 0, d: 0 },
    checklists: {},
    calc: { modality: `pcd`, gerais: 12, especificos: 24, discursiva: 30 }
  };

  ensureQuizRandomization();
  initCalculatorFromState();
  currentDomainFilter = `Todos`;
  initDomainChips();
  renderTrackList();
  renderTopicDetail(appState.selectedTopicId);
  renderQuizArea();
  initEssayFromState();
  restoreChecklistsFromState();
  updateAllKPIs();
  saveState();

  if (window.lucide && typeof window.lucide.createIcons === `function`) {
    window.lucide.createIcons();
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, `&amp;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`);
}

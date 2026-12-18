# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Checklist de regularização + simulador do custo pós-exclusão do Simples Nacional para o MEI notificado pela Receita Federal (404.368 MEIs em 2026): dívidas perdoadas pela LC 238/2026 × dívidas devidas, parcelamento, Desenrola e o custo de sair do Simples em 01/01/2027. Tudo local e offline, em pt-BR. PWA. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.

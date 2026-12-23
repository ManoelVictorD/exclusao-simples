# Runbook de operação: Exclusão Simples

Procedimento derivado do README, dos workflows em `.github/workflows/`,
de `docs/SLO.md` e de `docs/ROLLBACK.md` deste repositório. O que não
existe aqui não entra neste roteiro.

## Escopo

PWA estática publicada no GitHub Pages em
`https://manoelvictord.github.io/exclusao-simples/`, instalável no
celular e offline depois da primeira carga. Não há servidor, conta nem
envio de dados: checklist e simulações ficam no IndexedDB do aparelho
de quem usa. Operar este serviço é operar o deploy do Pages e a
integridade do conteúdo publicado.

## Subida local

Conforme o README, com Node na versão indicada nele:

```bash
npm ci
npm run dev
```

O Vite abre em `http://localhost:5173`. Para conferir o artefato de
produção antes de publicar:

```bash
npm run build
npm run preview
```

O build roda a checagem de tipos e gera o PWA em `dist/`.

## Publicação

O workflow `Deploy Pages` (`.github/workflows/pages.yml`) publica
sozinho a cada push na branch `main`: instala com
`npm ci --ignore-scripts`, roda `npm run build`, envia o `dist/` como
artefato do Pages e faz o deploy no ambiente `github-pages`. Também
pode ser disparado manualmente por `workflow_dispatch`. Não há etapa
manual de publicação fora desse workflow; se ele falhar, nada novo
entra no ar e a versão anterior continua servindo.

Antes do push que publica, a suíte precisa estar verde: `npm test`,
`npm run lint`, `npm run typecheck` e `npm run console-check`,
conforme o README.

## Saúde e verificação

- O workflow `Monitoramento (uptime)` roda de hora em hora: faz GET na
  página publicada esperando HTTP 200 e confere que o HTML referencia
  o bundle JS e o CSS compilado. Falha deixa o job vermelho e abre uma
  issue de monitoramento, uma por vez, sem duplicar.
- Alvo de `docs/SLO.md`: orçamento de erro mensal de 1% das
  verificações de uptime. Falha de uptime só fecha com recuperação
  verificada, nunca por silêncio.
- O uptime prova que o site responde e referencia os assets; não prova
  que o React monta a tela nem que o IndexedDB de quem usa está
  íntegro. Depois de publicar, abra a página como visitante, passe
  pelas quatro abas e confira o console limpo.
- Confira também o exemplo verificado do README no simulador: MEI de
  serviços com faturamento de R$ 10.000,00 por mês, sem empregados e
  contador de R$ 350,00, total fora do Simples de R$ 1.783,00.

## Incidente

- Página fora do ar ou HTML sem bundle: veja a issue aberta pelo
  monitoramento e o último run do `Deploy Pages`. Se o deploy falhou,
  corrija a causa e publique de novo pelo fluxo normal; se o deploy
  passou e o conteúdo está errado, use o rollback abaixo.
- Número fiscal errado publicado é incidente de conteúdo: a ferramenta
  é educativa e não substitui contador, mas prazo, perdão e fórmula
  errados induzem decisão errada. Corrija com a fonte oficial citada
  no README e na aba de prazos, com teste cobrindo o valor corrigido.
- Dado de quem usa nunca é tocado pela recuperação: checklist e
  simulações vivem no aparelho e nenhum procedimento deste roteiro
  apaga IndexedDB alheio.
- Registre o observado, o commit publicado e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato do Pages.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e `docs/INCIDENT-RESPONSE.md`.

## Rollback

Conforme `docs/ROLLBACK.md`:

1. Identifique a última release ou tag boa em GitHub Releases.
2. Restaure o artefato dela com redeploy do commit da tag no Pages,
   sem tocar dado do usuário.
3. Verifique depois da restauração: demonstração abrindo, console
   limpo e suíte verde no commit restaurado. Confirme no monitoramento
   de uptime que a página voltou a responder 200 com os assets.
4. Registre causa e correção no `CHANGELOG.md` antes de nova release.
5. Exercite este roteiro a cada release maior.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo que não esteja em `SUPPORT.md` ou em
  `docs/SLO.md`.

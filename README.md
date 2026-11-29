# lucastuxnet.github.io

Site acadêmico pessoal de Lucas A. Martins: https://pwned.com.br

Site estático (HTML + CSS + JS, sem build), hospedado no GitHub Pages. O layout segue o padrão de perfis de pesquisa (Google Scholar, ORCID, Semantic Scholar): coluna de perfil com identificadores e lista de publicações com busca, filtro por ano e exportação de citação (ABNT, APA, BibTeX).

## Estrutura

```
index.html            página única (perfil, publicações, software, formação, contato)
assets/css/style.css  estilos (tema claro/escuro automático + botão de alternância)
assets/js/main.js     busca, filtros, modal "Citar", repositórios via API do GitHub
assets/img/favicon.svg
CNAME                 domínio personalizado (pwned.com.br)
```

## Adicionar uma publicação

1. Em `index.html`, copie um bloco `<li class="pub" ...>` dentro de `<ul id="pubs">` e ajuste título, autores, local, ano, links e `data-keywords`.
2. Se o ano for novo, adicione um botão `<button class="filter" data-year="AAAA">` em `.filters`.
3. Em `assets/js/main.js`, adicione as citações em `CITES` com a mesma chave usada em `data-cite`.
4. Atualize os contadores `#pubCount` e `#statPubs`.

## Publicar

```bash
git add -A
git commit -m "Novo layout acadêmico"
git push origin main
```

Em Settings → Pages: Source = branch `main` / root; Custom domain = `pwned.com.br`.

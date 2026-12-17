# Gustrix Studio

Site estático de https://gustrix.com.br com catálogo, notícias, contato e documentos dos jogos.

## Publicação

O fluxo Publicar site do GitHub Actions executa `python scripts/build.py` na branch main e publica dist pelo GitHub Pages. O domínio é configurado em Settings → Pages. Para testar localmente, execute o comando de build e depois `python -m http.server 8000 -d dist`.

## Conteúdo

Em https://app.pagescms.org/ abra gustrix-studio. Edite Jogos, Novidades ou Estúdio e contato. Use nomes curtos únicos, com letras minúsculas sem acentos, números e hífens. A primeira capa em destaque abre o carrossel. Confira os status e links das lojas antes de publicar.

## Documentos

A central /legal/ reúne pares de arquivos HTML em content/legal/<jogo>/. Edite privacidade.html e termos.html no GitHub, mantendo apenas o conteúdo interno da página. Para cadastrar outro jogo, crie o par e informe os links completos no painel. Mantenha os endereços estáveis, mesmo quando um jogo estiver oculto no catálogo.

| Jogo | Política | Termos |
| --- | --- | --- |
| Ecos | https://gustrix.com.br/privacidade/ecos/ | https://gustrix.com.br/termos/ecos/ |
| Last Stand | https://gustrix.com.br/privacidade/last-stand/ | https://gustrix.com.br/termos/last-stand/ |
| Maroven | https://gustrix.com.br/privacidade/maroven/ | https://gustrix.com.br/termos/maroven/ |

A seção de exclusão do Maroven fica em /privacidade/maroven/#exclusao. Após publicar, teste cada endereço antes de trocar os links no Google Play. Preserve as páginas antigas para versões instaladas. O arquivo app-ads.txt é copiado para a raiz do site em cada publicação.

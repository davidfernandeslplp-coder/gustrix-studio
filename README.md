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

## Idiomas e divulgação

Execute `python scripts/build.py` e sirva `dist` na raiz de um servidor HTTP.
A página inicial, os jogos e as notícias têm versões pt, en, es, ru, de, fr e ja.
Para cada texto novo, inclua em `scripts/translations.txt` uma linha com as sete versões nessa ordem, separadas por |. Conteúdo sem tradução continua em português. Os originais jurídicos em português ficam em content/legal. Cada trecho novo precisa de tradução nos seis JSON de content/legal-i18n antes de publicar. A compilação bloqueia se faltar algum trecho. Use ?original=pt para consultar o original sem redirecionamento.
O build gera sitemap.xml, robots.txt, URLs canônicas, alternates e prévias de compartilhamento.

## Estatísticas opcionais

Em Estúdio e contato, informe o ID público de medição G-… no campo Google Analytics 4. Deixe vazio para desativar. Antes de ativar, revise o aviso de privacidade do site e as configurações da propriedade.
Após a permissão do visitante, a integração registra visualizações e eventos game_click (banner ou catálogo) e google_play_click (saída para a loja). Os parâmetros game e source_area identificam o jogo e a origem. O visitante pode rever a escolha no rodapé em Estatísticas.

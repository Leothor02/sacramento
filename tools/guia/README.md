# Guia de Sacramento

A página inicial leva a `/guia/`. As fichas, imagens, fontes e o mapa são arquivos estáticos deste repositório. A instalação do jogo continua independente. A busca, a navegação por links e os favoritos funcionam no navegador. Os favoritos ficam no armazenamento local do site.

## Atualização

Use Python 3.11 ou mais recente, com o pacote Playwright e o Chromium instalado. Execute na raiz do repositório.

```sh
python3 tools/guia/gerar.py
python3 tools/guia/testar.py
```

O gerador abre uma partida local com sorteio reproduzível, verifica as clareiras pelo posicionamento real, percorre cada andar, coleta os atributos e exporta `guia/dados.js`. Ele gera um mapa a partir dos biomas e estradas, e renderiza os retratos 3D ausentes. Use `--retratos` quando os modelos mudarem ou quando os NPCs forem reordenados. O teste verifica as referências a arquivos, o vínculo entre as criaturas e os lugares, as fichas, os favoritos, a busca e a navegação até o mapa.

As ilustrações em folhas de imagens foram geradas com IA para esta edição do guia. A ordem das células está no gerador. As variantes podem compartilhar o ícone da família, e os equipamentos com modelos têm também uma vista 3D. As localizações de criaturas sem aparição comprovada ficam vazias. Nesses casos os valores de combate são estimativas de projeto. Uma mesma espécie pode ter uma ficha de inimigo comum e outra de chefe. Vida e ataque mudam com a fronteira, o andar e os modificadores de elite. O jogo mede a carga em unidades e usa defesa fixa zero para os monstros.

## Controles acrescentados

- **K** abre o grimório e as poções. Dentro da cidade, o botão da oficina permite forjar equipamentos de escamas, cordas e picaretas.
- **4** conjura a técnica preparada. As magias exclusivas exigem derrotar o chefe, ter o nível indicado e conhecer a escola. A vitória fica registrada no personagem da partida. As técnicas têm recarga compartilhada.
- Os atalhos podem ser alterados em Controles. Um clique direito no botão da magia também abre o grimório.

Os níveis e os valores de equipamentos do catálogo não implicam disponibilidade em loja. As fichas indicam as fontes conhecidas. Confirme os nomes e as rotas no guia antes de publicar mudanças.

## Trilhas de caça

A aba **Trilhas** do bestiário lista as dez espécies regionais. Em **Itens**, o mesmo filtro reúne materiais, equipamentos, tônicos e técnicas. Cada ficha indica a receita, o local da caçada ou a técnica aprendida. Na cidade, abra o grimório com **K** e escolha **Oficina da cidade**. A aba **Disponíveis** considera o nível e os materiais presentes na mochila.

O progresso das caçadas pertence ao personagem durante a partida. As vitórias contam antes de aprender a escola. Cavaleiro e ferreiro estudam a mesma espécie. As receitas usam materiais e preservam a exigência de concluir a primeira arma para equipar armas do catálogo. Os chefes de evento não entram no progresso das trilhas.

O jogo associa as imagens das pranchas aos identificadores em `TRAIL_SHEETS`. As imagens em `guia/img/trilhas.webp` e `guia/img/forja.webp` têm 4 × 4 células. A prancha `guia/img/oficina.webp` tem 5 × 5. São ilustrações de referência feitas com IA. A corda e a picareta de aço usam os ícones das versões de ferro. As fichas também exibem o modelo do motor 3D quando disponível. Ao trocar uma prancha, atualize também a cópia incorporada no CSS do jogo para manter as imagens disponíveis offline.

Para gerar uma edição portátil e conferir reinos e trilhas, execute na raiz do projeto.

```sh
python3 tools/guia/portatil.py ../Sacramento-Trilhas-PC.html
python3 tools/testar_reinos.py ../Sacramento-Trilhas-PC.html
```

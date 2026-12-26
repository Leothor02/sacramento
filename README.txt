============================================================
SACRAMENTO — SITE DO JOGO
Passo a passo para colocar no ar (GitHub + Cloudflare + Supabase)
============================================================

Este pacote tem 5 arquivos:

1) index.html ......... a página inicial do site do jogo
                        (só o nome Sacramento, o resuminho sem
                        spoiler e o botão Jogar)
2) jogo.html .......... o jogo em si (o botão Jogar abre ele
                        direto, em outra tela)
3) README.txt ......... este passo a passo
4) supabase-jogo.sql .. o banco de dados inicial (contas e
                        personagens), para usar no Supabase depois

5) horizonte.png ...... a ilustração da abertura e da criação de personagem

Mantenha index.html, jogo.html e horizonte.png juntos na mesma
pasta do repositório. Sem o jogo.html ao lado, o botão Jogar
não encontra o jogo.

------------------------------------------------------------
PARTE 1 — CRIAR O REPOSITÓRIO NO GITHUB
------------------------------------------------------------

Você já tem conta no GitHub: Leothor02. É nela que o site vai ficar.

1. Abra o navegador e entre em github.com
2. Faça login com a sua conta (Leothor02)
3. No canto superior direito, clique no sinal de + (mais)
4. Clique em "New repository" (novo repositório)
5. Em "Repository name" (nome do repositório), escreva:
      sacramento
   (tudo minúsculo, com hífen, sem espaço e sem acento)
6. Em "Description" (descrição), pode escrever:
      Site do jogo Sacramento
7. Deixe marcado "Public" (público).
   Por quê: a Cloudflare lê o repositório com mais facilidade
   assim, e o site em si vai ser público de qualquer jeito.
   Não tem nenhuma chave secreta nesses arquivos.
8. NÃO marque nenhuma caixinha de "Initialize this repository"
   (Add a README file, .gitignore, license). Deixe tudo desmarcado,
   porque a gente vai subir os arquivos prontos.
9. Clique no botão verde "Create repository"

Pronto, o repositório existe. Ele vai estar vazio, e o GitHub vai
mostrar uma tela com instruções. Ignora aquelas instruções de
comando: você vai subir os arquivos pelo botão, que é o jeito
mais fácil (Parte 2).

------------------------------------------------------------
PARTE 2 — SUBIR OS ARQUIVOS NO GITHUB (SEM PROGRAMA NENHUM)
------------------------------------------------------------

1. Na página do repositório sacramento, procure o link
   "uploading an existing file" (no meio da tela, na frase
   "...or uploading an existing file").
   Se não achar: clique em "Add file" (botão perto do topo)
   e depois em "Upload files".
2. Vai abrir uma área escrito "Drag files here to add them to
   your repository" (arraste os arquivos aqui).
3. Abra a pasta do pacote no seu computador, selecione os
   5 arquivos (index.html, jogo.html, horizonte.png, README.txt e
   supabase-jogo.sql) e arraste todos para dentro dessa área.
   (Também dá para clicar em "choose your files" e escolher
   os arquivos na janela que abre.)
4. Espere os 4 nomes aparecerem na lista da tela.
5. Role a página até embaixo. Em "Commit changes", no primeiro
   campo, escreva:
      Site inicial do jogo
6. Clique no botão verde "Commit changes".

Pronto. Os arquivos estão no GitHub. Daqui para frente, toda vez
que a gente mudar o site ou o jogo, é só repetir: abrir o
repositório, "Add file" > "Upload files", arrastar o arquivo
novo por cima (ele substitui o antigo de mesmo nome) e clicar
em "Commit changes". A Cloudflare percebe a mudança sozinha e
atualiza o site em 1 ou 2 minutos (Parte 3).

------------------------------------------------------------
PARTE 3 — LIGAR NA CLOUDFLARE (O SITE NO AR, DE GRAÇA)
------------------------------------------------------------

Você já usa a Cloudflare (o Monitor de Atividades está num
endereço workers.dev seu). O site do jogo vai entrar na mesma
conta, como um projeto novo, separado do Monitor.

O caminho recomendado aqui é o Cloudflare Pages, que foi feito
exatamente para site que vem do GitHub: você liga uma vez e
toda atualização no GitHub republica o site sozinha.

1. Entre em dash.cloudflare.com e faça login na sua conta
2. No menu da esquerda, clique em "Workers & Pages"
3. Clique no botão "Create" (criar)
4. Escolha a aba/opção "Pages"
5. Clique em "Connect to Git" (conectar ao Git)
6. Clique em "Connect GitHub" e autorize o acesso quando o
   GitHub pedir. Se ele perguntar quais repositórios, escolha
   o sacramento (ou "All repositories", se preferir).
7. Na lista de repositórios, selecione:
      sacramento
   e clique em "Begin setup" (começar a configuração)
8. Na tela de configuração:
   - "Project name": sacramento-jogo  (sacramento sozinho ja e de uma loja de roupas)
   - "Production branch": main
   - "Framework preset": deixe "None" (nenhum)
   - "Build command": deixe VAZIO (não escreva nada)
   - "Build output directory": deixe vazio ou escreva só  /
     (o site é HTML puro, não tem etapa de construção)
9. Clique em "Save and Deploy" (salvar e publicar)
10. Espere 1 ou 2 minutos. A Cloudflare vai mostrar um endereço
    parecido com:
        sacramento-jogo.pages.dev
    Esse é o endereço do site do jogo. Abre ele e confere:
    a página inicial tem que aparecer com o botão Jogar.

Daí em diante é automático: subiu arquivo novo no GitHub
(Parte 2), a Cloudflare republica o site sozinha. Não precisa
entrar na Cloudflare de novo para atualizar.

E o domínio bonito (tipo sacramentojogo.com.br)?
- O endereço .pages.dev já funciona de graça para sempre.
- Se um dia quiser um domínio próprio, compra no Registro.br
  (mais ou menos R$ 40 por ano) e liga aqui na Cloudflare em
  Workers & Pages > sacramento-jogo > Custom domains.
  Isso é opcional e pode ficar para depois, quando o jogo
  estiver redondo.

------------------------------------------------------------
PARTE 4 — ONDE ENTRA O SUPABASE (CONTAS E PERSONAGENS)
------------------------------------------------------------

O Supabase NÃO é necessário para o site abrir nem para testar
o jogo. Ele entra depois, quando o jogo virar online de
verdade, para guardar:

- as contas dos jogadores (login e senha)
- os personagens de cada conta (nome, raça, profissão, nível,
  atributos, onde o personagem parou, inventário...)

Ou seja: GitHub guarda os arquivos, Cloudflare mostra o site,
Supabase guarda os dados dos jogadores.

Quando chegar essa hora, o caminho é este:

1. Entre em supabase.com e faça login (pode ser com a mesma
   conta do GitHub, clicando em "Continue with GitHub")
2. Clique em "New project" (novo projeto)
3. Dê um nome, por exemplo: sacramento
4. Crie uma senha de banco de dados quando ele pedir e GUARDE
   essa senha num lugar seguro seu. Ela é sua, não precisa
   mandar para ninguém (nem para mim).
5. Escolha a região mais perto do Brasil que aparecer
   (geralmente "South America (São Paulo)")
6. Clique em "Create new project" e espere ele preparar
   (leva 1 ou 2 minutos)
7. Com o projeto aberto, clique em "SQL Editor" no menu da
   esquerda
8. Clique em "New query" (nova consulta)
9. Abra o arquivo supabase-jogo.sql deste pacote, copie o
   conteúdo inteiro e cole na caixa do SQL Editor
10. Clique em "Run" (executar), no canto inferior direito
11. Se aparecer "Success", deu certo: as tabelas de contas
    (perfis) e personagens foram criadas, já com as regras de
    segurança (RLS) ligadas, para cada jogador só enxergar e
    mexer nos próprios personagens.

Sobre as chaves do Supabase (LEIA, É IMPORTANTE):
- Em Project Settings > API aparecem duas chaves:
  * "anon public" / "publishable key": essa é a chave pública.
    É ela que vai no código do site/jogo, junto da URL do
    projeto. Pode me mandar essa, sem problema.
  * "service_role" / "secret key": essa é a chave secreta, que
    passa por cima de todas as regras de segurança.
    NUNCA coloque ela no site, no GitHub ou em conversa.
    Ela não é necessária para o jogo funcionar.
- Regra simples: chave pública pode compartilhar, chave
  secreta nunca sai do painel do Supabase.

A ligação do jogo com o Supabase (tela de login, salvar e
carregar personagem) a gente faz numa etapa seguinte, quando
você disser. O banco já vai estar pronto esperando.

------------------------------------------------------------
RESUMO DA ÓPERA
------------------------------------------------------------

1. GitHub: criar o repositório sacramento e subir os
   5 arquivos (index.html, jogo.html, horizonte.png, README.txt,
   supabase-jogo.sql)
2. Cloudflare: Workers & Pages > Create > Pages >
   Connect to Git > escolher sacramento > Deploy
3. Site no ar em sacramento-jogo.pages.dev
4. Depois, quando o jogo for online: criar o projeto no
   Supabase e rodar o supabase-jogo.sql no SQL Editor
5. O botão Jogar abre o jogo.html direto, em outra tela.
   Para atualizar o jogo depois, é só subir o jogo.html novo
   por cima do antigo (e o index.html novo, quando mudar)

Qualquer tela que aparecer diferente do descrito aqui, me manda
uma foto/print da tela que eu te digo exatamente onde clicar.

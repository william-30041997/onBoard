## PROJETO TODO LIST

### Stack do backend
#### Banco de dados
* Postgres SQL
* Liquibase ( constrole de versionamento de migrations )

### Liguagem
* Python
* Quart
* SQL Alchemy Core
* Pydantic
* Docker
* poetry para gerenciamento de pacotes

### Ojetivo
Criar uma todo list funcional, o layout inicial dos models estão em models.svg
Inicialmente só trabalharemos com os models em questão, mas deixe aberto para adicionar autenticação futuramente

### Etapa 1
Usando a stack mencionada, vamos criar o banco de dados chamado TODO e subir no docker, em seguida iremos criar os models e subir a primeira migrations.
Disclamers:
1. A categoria das listas poderá ser uma lista de enums ja criado pela gente, contudo o usuario poderá adicionar uma categoria nova se ele não encotrar na lista, ou seja, não podemos apenas validar a lista que criamos incialmente

### Etapa 2
Agora que todas as rotas funcionam, temos que adicionar o model de user e sessão. Precisaremos criar autenticação via cookies. Então teremos o model de usuario e o model de sessao (ambos voce vai criar). Como agora temos o user, então precisamos relacionar as duas tabelas existentes a este model.
Alem disso, criaremos a autenticação via middlere da sessão encaminhada. 

### Etapa 3
Atualmente temos apenas o postgres rodando no docker. Nesta etapa é preciso passar o backend também lá para dentro. Então vamos executar essa integração e deixar tudo rodando no docker. perceba que temos um programa que esta rodando localmente que é o liquidbase, temos que passar ele tbm para o docker, pois esta rodando na maquina. Prepara o ambiente para essa execução

### Etapa 4
Agora vamos fazer o set inicial do ambiente do frontend
stack:
* Typescript
* React
* MobX 
* MobX-State-Tree
* Nextjs
* Para componentes, podemos usar o shadcn
* Para style usaremos o tailwindcss

Nessa etapa apenas vamos configurar o ambiente


### Etapa 5
Adição de algumas libs importantes no frontend
Nesta etapa vamos configurar as libs que irão ter contato com api e outras mais especificas. Usaremos
* Axios
* Tanstack react query
* react hook form - para os forms de auth e de criação de task e listas
* zod para validação

O ambiente atual deve ser integrado por essas libs
O axios sera responsavel por realizar as chamdas, vamos criar um client para ele
O tanstack query será responsavel por gerenciar os estados da chamada com o useQuery e o useMutation por exemplo
O react hook form será responsavel pela logica do Form e validará os dados com o zod


### Etapa 6
Criação dos stores e integração com as apis, vamos deixar o objetos prontos para serem consumos pelos componentes da pagina
* Store Auth
* Store List
* Store Task


### Etapa 7
Criação do modal de autenticação. Teremos um modal com duas visões que será Login e Register.
Este modal terá o form de login e terá o form de register
Vamos usar o Dialog para criar esse modal. O form será gerenciado pelo react hook form como combinado acima.
A vizualização do form será dada pelo status. Se o user não tiver token da sessão no cookies então ele abre como register (é preciso verificar os cookies do navegador) 
Se tiver o token nos cookies, mas não estiver valido, então abrir o modal no tipo login
Após realizar o cadastro, ai mudamos o tipo do modal para login para ele realizar o login com a conta criada
Cuidado no gerenciamento desse estado do tipo, pode gerar bugs. Por exemplo, digamos que eu criei a conta, mas ainda não tenho o cookie da sessão, então se eu mudar para o login dependendo da forma que vc escrever essa logica, o é possível que ele volte para o tipo register novamente por conta dessa verificação do cookie. Então vamos fazer de uma forma  correta e controlada para evitar bugs. 
Então Para iniar vamos criar a page que vai ser '/' mesmo, vamos criar uma pasta de modules que vai ter todos o componentes e o que for necessario para puplar essa pagina. Ai dentro de modulos teremos auth e dentro de auth teremos ui -> modal (que será o dialog do shadcn)
Todo este form estará vinculado ao Store do user
j

### Etapa 8
Aqui faremos apenas uma alteração simples, mas que envolve o model de User, ou seja, no backend teremos que realizar uma migration e no frontend teremos que ajustar o objeto relacionado
Atualmente temos no model User apenas email e senha, não temos o nome do user. Então, para isso, vamos criar um field de nome do user. Esse nome retornará nas respostas relaciondas ao auth. 


### Etapa 9
Nesta etapa, iniciaremos a contrução dos componente Lista e Tarefas. No arquivo list_card_component.svg, eu desenhei uma base de como estou pensando esse componente. 
Usaremos o framer motion para fazer a animação do toogle aparecendo ao lado do nome da lista e da task e nome em si transladando para a direta.
O icones usaremos o LucidReact que ja esta instalado


### Etapa 10
Nesta etapa criaremos o botão para add uma lista. Este botão está sempre do lado direito da ultima lista, ou seja, ele sempre será visivel.
No arquivo create_list_component.svg, temos o schema de como será feito ele.
Explicação. Ao clicar no botão abriremos um popover ou algo do tipo (não quero modal) com o form para add a lista. 
As categorias serão apresentadas em um multiselect que ja temos o componente montado em multiple-select.tsx e temos a opção nele de adcionar categorias que não estão na lista, essas categorias serão enviadas na chave custom na api e as que estão na lista, na chave enum. Add uma pequena animação quando a lista for criada


### Etapa 11
Nesta etapa trabalharemos com a adição da task e melhoras no card da lista
1. Melhorias do card da lista.
 * O titulo do card deve ser editable. Pois se for alterado o titulo, faremos um update nele. Então, assim como por exemplo no trello, se clicarmos no titulo do card teremos a opção de alterá-lo, faremos o mesmo aqui.
 * Ao excluir a lista, ele abre um popup do navegador. Vamos criar um modal chamdo Confirm onde o user vai interagir com ele ao inver do modal do navegador.
2. Adição das tasks:
 * Como havia monstrado no list_card_component.svg iremos adiconar as task. No bottom do card da lista teremos o botão para add unma task. 
 * Assim que clicado, vai aparecer o popover com o form para add a task
 * Se atentar em quebrar o texto com elipses caso a descrição da task seja grande, pois teremos mais items no card da task. Veja list_card_component.svg


### Etapa 12
Nesta etapa vamos corrigir alguns bugs e add algumas features tbm
1. Ao clicar em adicionar tarefa, e em seguida clicar no input da descrição para add uma descrição, todos os componentes são renderizados novamente e o popover fecha.
2. Não esta sendo possivel excluir a tarefa criada.
3. Ao clicar no card e selecionar ele todos os componete do card são renderizados novamente, ou seja, da uma piscada. Isso é pessimo para a ui, não há necessidades disso e acaba atrapalhando no ux
4. Adiconar o datepicker para selecionar uma data de expiração da tarefa. Campo opicional como descreve o model.


### Etapa 13
Aqui iremos add algumas features.
1. Alterar descrição da task. Assim como alterar o titulo da lista, também queremos algo parecido para task.
2. Mostar a data de expiração da task abaixo da descrção
3. Vamos alterar o comportamento da descrição da task, ao inves de trucar o texto, ele expande verticalmente para apresentar toda a descrição. Na pasta temos o arquivo image.png onde mostra a tag da data de expiração e um exemplo de uma descrição grande.
4. Criar um sistema cores para as tasks quando tem data de expiração. Então teremos vermelho para expirado, laranja para no dia e verde para concluido no prazo e transparente para no prazo e não concluido


### Etapa 14
Aqui iremos verificar se o dockerfile do frontend esta correto
Vamos adicionar o fronend ao dockercompose do projeto, e subir o front para o docker.
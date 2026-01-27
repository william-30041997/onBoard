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
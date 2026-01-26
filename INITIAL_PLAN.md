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
Depois de concluir a etapa 1 iremos inciar esta etapa.
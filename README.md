# Sistema de Controle de Estoque

Aplicação web desenvolvida com Java (Spring Boot), MySQL, HTML, CSS e JavaScript para cadastro de usuários, gerenciamento de categorias e produtos, e controle de movimentações de entrada e saída.

## Requisitos
* Java 21
* MySQL Server

## Como configurar e rodar

**1. Banco de dados**
Com o MySQL ativo, rode o script SQL enviado junto ao projeto para criar o banco `controle_estoque` e as tabelas.

**2. Conexão no Spring Boot**
Abra o arquivo `src/main/resources/application.properties` e ajuste o usuário e a senha do seu MySQL local:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/controle_estoque?useSSL=false&serverTimezone=America/Bahia&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=sua_senha
```
*(Se o seu MySQL não usar senha, deixe `spring.datasource.password=` em branco).*

**3. Subir a aplicação**
Pelo terminal, entre na pasta `projeto-spring-boot/demo` e execute:

```bash
# Windows
.\mvnw.cmd spring-boot:run

# Linux / macOS
./mvnw spring-boot:run
```
Se preferir, basta abrir o projeto na IDE e rodar a classe `DemoApplication.java`.

## Acesso ao sistema
Com o servidor rodando na porta 8080, acesse no navegador:

`http://localhost:8080/login.html`

No primeiro acesso, clique em **Criar conta** para registrar um usuário e depois faça login para liberar o menu principal, cadastrar categorias/produtos e movimentar o estoque.

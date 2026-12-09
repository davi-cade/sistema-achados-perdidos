
## Como executar o projeto

### Pré-requisitos

- Node.js
- npm
- Git

### Instalação e execução

```bash
git clone https://github.com/davi-cade/sistema-achados-perdidos.git
cd sistema-achados-perdidos/backend
npm ci
node database/seed.js
node main.js
```

Após iniciar o servidor, acesse http://localhost:9000.

### Acesso ao sistema

**Aluno:** realize o cadastro pela tela inicial.

**Funcionário:** selecione a opção "Sou funcionário" e utilize as credenciais de demonstração:

- Matrícula: 20252ADSGR0076
- Senha: 123456

### Observações

- A execução do seed.js é necessária para inicializar o banco de dados e cadastrar o funcionário.
- O banco de dados utiliza SQLite.
- O código de recuperação de senha é exibido no terminal do servidor.
- Para encerrar o servidor, pressione Ctrl + C.


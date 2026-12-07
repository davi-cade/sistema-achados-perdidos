// Obtendo o formulário de login
const formulario = document.getElementById("form-login")

// Obtendo o elemento que exibe as mensagens de erro
const mensagem = document.getElementById("mensagem")

// Executando a função quando o formulário for enviado
formulario.addEventListener("submit", realizar_login)

async function realizar_login(evento) {

    // Impede que o formulário recarregue a página
    evento.preventDefault()

    mensagem.textContent = ""

    // Obtendo os dados digitados pelo usuário
    const matricula = document.getElementById("matricula").value
    const senha = document.getElementById("senha").value

    try {

        // Enviando os dados para a rota de login do backend
        const resposta = await fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                matricula: matricula,
                senha: senha
            })
        })

        // Convertendo a resposta do backend em um objeto JavaScript
        const dados = await resposta.json()

        // Verificando se o login foi realizado com sucesso
        if (resposta.ok) {

            // Guardando a identificação do usuário no navegador
            localStorage.setItem("usuario", JSON.stringify(dados.usuario))

            // Redirecionando para a página principal
            window.location.href = "home.html"

        } else {

            // Exibindo a mensagem de erro enviada pelo backend
            mensagem.textContent = dados.mensagem || "Matrícula ou senha incorreta"

        }

    } catch (erro) {

        // Mensagem caso não seja possível acessar o servidor
        mensagem.textContent = "Não foi possível conectar ao servidor"

    }
}

// Identificando a página atual
const pagina = window.location.pathname.split("/").pop()

const formulario = document.querySelector("form")

// Função responsável por enviar requisições ao servidor
async function enviarRequisicao(rota, dados) {
    const resposta = await fetch(rota, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    })

    const resultado = await resposta.json()

    if (!resposta.ok) {
        throw new Error(resultado.mensagem)
    }

    return resultado
}

// Executando quando o formulário for enviado
formulario.addEventListener("submit", async function(evento) {

    evento.preventDefault()

    const botao = formulario.querySelector("button")
    botao.disabled = true

    try {

        // Primeira etapa: solicitar o código
        if (pagina === "recuperar-senha.html") {

            const matricula =
                document.querySelector("#matricula").value.trim()

            const email =
                document.querySelector("#email").value.trim()

            const resultado = await enviarRequisicao(
                "/recuperar-senha",
                {
                    matricula: matricula,
                    email: email
                }
            )

            sessionStorage.setItem(
                "solicitacao",
                resultado.solicitacao
            )

            sessionStorage.removeItem("autorizacao")

            window.location.href = "codigo-email.html"
        }

        // Segunda etapa: validar o código
        else if (pagina === "codigo-email.html") {

            const codigo =
                document.querySelector("#codigo").value.trim()

            const resultado = await enviarRequisicao(
                "/validar-codigo",
                {
                    solicitacao: sessionStorage.getItem("solicitacao"),
                    codigo: codigo
                }
            )

            sessionStorage.setItem(
                "autorizacao",
                resultado.autorizacao
            )

            window.location.href = "nova-senha.html"
        }

        // Terceira etapa: cadastrar a nova senha
        else if (pagina === "nova-senha.html") {

            const senha =
                document.querySelector("#nova-senha").value

            const confirmacao =
                document.querySelector("#confirmar-senha").value

            // Verificando se as duas senhas são iguais
            if (senha !== confirmacao) {
                alert("As senhas não correspondem")
                return
            }

            if (senha.trim().length < 6) {
                alert("A senha deve possuir pelo menos seis caracteres")
                return
            }

            const resultado = await enviarRequisicao(
                "/nova-senha",
                {
                    solicitacao: sessionStorage.getItem("solicitacao"),
                    autorizacao: sessionStorage.getItem("autorizacao"),
                    senha: senha
                }
            )

            // Limpando os dados temporários da recuperação
            sessionStorage.removeItem("solicitacao")
            sessionStorage.removeItem("autorizacao")
            localStorage.removeItem("usuario")

            alert(resultado.mensagem)

            window.location.href = "index.html"
        }

    } catch (erro) {
        alert(erro.message)

    } finally {
        botao.disabled = false
    }
})

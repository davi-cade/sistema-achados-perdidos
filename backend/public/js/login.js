const formulario = document.getElementById("form-login")

const mensagem = document.getElementById("mensagem")

formulario.addEventListener("submit", realizar_login)

async function realizar_login(evento) {

    evento.preventDefault()

    mensagem.textContent = ""

    const matricula = document.getElementById("matricula").value
    const senha = document.getElementById("senha").value

    try {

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

        const dados = await resposta.json()

        if (resposta.ok) {

            localStorage.setItem("usuario", JSON.stringify(dados.usuario))

            window.location.href = "home.html"

        } else {

            mensagem.textContent = dados.mensagem || "Matrícula ou senha incorreta"

        }

    } catch (erro) {

        mensagem.textContent = "Não foi possível conectar ao servidor"

    }
}
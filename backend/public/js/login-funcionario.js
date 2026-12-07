
const formulario = document.querySelector("form")

// Realizando o login do funcionário
formulario.addEventListener("submit", async function(evento) {

    evento.preventDefault()

    const matricula = document.querySelector("#matricula").value
    const senha = document.querySelector("#senha").value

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

        const resultado = await resposta.json()

        if (!resposta.ok) {
            alert(resultado.mensagem)
            return
        }

        // Verificando o tipo de usuário
        if (resultado.usuario.tipo !== "funcionario") {
            alert("Esta área é exclusiva para funcionários.")
            return
        }

        // Salvando os dados do funcionário logado
        localStorage.setItem(
            "usuario",
            JSON.stringify(resultado.usuario)
        )

        window.location.href = "admin.html"

    } catch (erro) {
        alert("Não foi possível realizar o login.")
        console.log(erro)
    }
})

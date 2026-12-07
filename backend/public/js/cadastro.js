
const formulario = document.querySelector("#form-cadastro")

// Convertendo a foto para Base64
function converterFoto(arquivo) {
    return new Promise(function(resolve, reject) {

        const leitor = new FileReader()

        leitor.onload = function() {
            resolve(leitor.result)
        }

        leitor.onerror = reject

        leitor.readAsDataURL(arquivo)
    })
}

// Enviando os dados do cadastro
formulario.addEventListener("submit", async function(evento) {

    evento.preventDefault()

    const senha = document.querySelector("#senha").value

    const confirmacao =
        document.querySelector("#confirmar-senha").value

    const arquivo =
        document.querySelector("#foto").files[0]

    // Verificando a confirmação da senha
    if (senha !== confirmacao) {
        alert("As senhas não correspondem")
        return
    }

    // Verificando se o usuário selecionou uma foto
    if (!arquivo) {
        alert("Selecione uma foto de perfil")
        return
    }

    // Verificando o formato da imagem
    const formatos = ["image/jpeg", "image/png", "image/webp"]

    if (!formatos.includes(arquivo.type)) {
        alert("Selecione uma imagem JPG, PNG ou WebP")
        return
    }

    // Limitando a foto a 2 MB
    if (arquivo.size > 2 * 1024 * 1024) {
        alert("A foto deve possuir no máximo 2 MB")
        return
    }

    const botao = formulario.querySelector("button")
    botao.disabled = true

    try {

        const foto = await converterFoto(arquivo)

        const usuario = {
            nome: document.querySelector("#nome").value.trim(),
            matricula: document.querySelector("#matricula").value.trim(),
            turma: document.querySelector("#turma").value.trim(),
            telefone: document.querySelector("#telefone").value.trim(),
            email: document.querySelector("#email").value.trim(),
            senha: senha,
            foto: foto
        }

        // Enviando os dados ao Express
        const resposta = await fetch("/cadastro", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(usuario)
        })

        const resultado = await resposta.json()

        if (!resposta.ok) {
            alert(resultado.mensagem)
            return
        }

        alert(resultado.mensagem)

        window.location.href = "index.html"

    } catch (erro) {

        alert("Não foi possível realizar o cadastro")
        console.log(erro)

    } finally {

        botao.disabled = false
    }
})

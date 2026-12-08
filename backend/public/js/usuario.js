
const usuario = JSON.parse(localStorage.getItem("usuario"))

if (!usuario) {

    window.location.replace("index.html")

}

const botoes_sair = document.querySelectorAll(".sair")

for (const botao of botoes_sair) {
    botao.addEventListener("click", sair)
}

function sair(evento) {

    evento.preventDefault()

    localStorage.removeItem("usuario")

    window.location.replace("index.html")

}

const botao = document.getElementById("apagar");
let confirmando = false;
botao.addEventListener("click", async () => {
  if (!confirmando) {
    confirmando = true;
    botao.textContent = "Clique de novo para apagar tudo";
    return;
  }
  await chrome.storage.local.clear();
  confirmando = false;
  botao.textContent = "Valores apagados";
});

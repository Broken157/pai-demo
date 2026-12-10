(() => {
  const stages = {"cenario":"catálogo de oficinas fictícias","diagnostico":{"codigo":1,"ausentes":["oficinas.csv"]},"git":{"branch":"main","estados":{"README.md":" M","oficinas.csv":"??"}},"entrega":{"codigo":0,"ausentes":[],"sha256":"e9eb9bbac3599e520ecaa3bc1d2eb4d3db49a3e3e042e4f92166e8cd849a8667","sha256_confere":true,"conteudo_csv_confere":true}};
  const labels = {
    diagnostico: ["Diagnóstico", "A verificação relatou um arquivo ausente e terminou com código 1."],
    git: ["Mudanças no Git", "O README foi atualizado e o arquivo de oficinas apareceu como novo no estado registrado."],
    entrega: ["Entrega final", "O diagnóstico retornou código 0. O hash e o conteúdo do CSV conferiram com os valores esperados."]
  };
  const output = document.querySelector("#pipeline-output");
  const title = document.querySelector("#console-title");
  const explanation = document.querySelector("#console-explanation");
  const message = document.querySelector("#copy-message");
  const buttons = [...document.querySelectorAll("[data-stage]")];

  function select(button) {
    const stage = button.dataset.stage;
    buttons.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
    title.textContent = labels[stage][0];
    explanation.textContent = labels[stage][1];
    output.textContent = JSON.stringify(stages[stage], null, 2);
    message.textContent = "";
  }

  buttons.forEach((button) => button.addEventListener("click", () => select(button)));
  document.querySelector("#copy-output").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.textContent);
      message.textContent = "Saída copiada.";
    } catch {
      message.textContent = "Selecione o texto da saída para copiar.";
    }
  });
  select(buttons[0]);
})();

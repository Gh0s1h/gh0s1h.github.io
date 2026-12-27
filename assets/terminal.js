const input = document.querySelector("#terminal-input");
const history = document.querySelector("#terminal-history");

if (input && history) {
  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;

    const command = input.value.trim();
    if (!command) return;

    const normalized = command.toLowerCase();
    const response = normalized.includes("sudo")
      ? "Nice try 😄"
      : normalized === "help"
        ? "Try: help, coffee, or pizza"
        : normalized === "coffee"
          ? "Time to go make your own ☕"
          : normalized === "about"
            ? "A portfolio terminal. No real commands run here."
                : normalized === "pizza"
                ? "I'm starting to get hungry too..."
                    : `Command not found: ${command}`;


    const commandLine = document.createElement("p");
    commandLine.className = "terminal-line";
    commandLine.textContent = `$ ${command}`;

    const outputLine = document.createElement("p");
    outputLine.className = "terminal-output";
    outputLine.textContent = response;
    
    history.replaceChildren();
    history.append(commandLine, outputLine);
    input.value = "";
    input.blur();
  });
}
import { openNyanfoxPath } from "./nyanfox.js";

const prompt = "~ $";

export const terminal = {
  name: "Terminal",
  icon: "terminal",
  windowClass: "terminal-window",
  content: `<div class="terminal-shell">
    <div class="terminal-output" role="log" aria-label="Keluaran terminal" tabindex="0">Ketik help untuk melihat perintah.</div>
    <form class="terminal-form">
      <span class="terminal-prompt" aria-hidden="true">${prompt}</span>
      <input id="terminal-command" aria-label="Perintah terminal" data-initial-focus autocomplete="off" autocapitalize="off" spellcheck="false">
    </form>
  </div>`,
  mount({ panel }, openApp) {
    const shell = panel.querySelector(".terminal-shell");
    const output = panel.querySelector(".terminal-output");
    const form = panel.querySelector(".terminal-form");
    const input = form.querySelector("input");
    const commands = {
      help: () => "help · ls · whoami · open <blog|projects> · echo <teks> · date · clear · exit",
      ls: () => "blog/  projects/",
      whoami: () => "guest@nyandows98",
      open: target => {
        if (target !== "blog" && target !== "projects") return "Gunakan open blog atau open projects.";
        const path = "/" + target;
        openNyanfoxPath(openApp, path);
        return "Membuka " + path;
      },
      echo: text => text,
      date: () => new Date().toLocaleString("id-ID"),
      clear: () => { output.replaceChildren(); },
      exit: () => { panel.querySelector(".titlebar button:last-child").click(); }
    };

    function print(text, showPrompt = false) {
      const line = document.createElement("div");
      if (showPrompt) {
        const prefix = document.createElement("span");
        prefix.className = "terminal-prompt";
        prefix.textContent = prompt + " ";
        line.append(prefix);
      }
      line.append(text);
      output.append(line);
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const commandLine = input.value.trim();
      input.value = "";
      if (!commandLine) return;
      const [command] = commandLine.split(/\s+/, 1);
      const args = commandLine.slice(command.length).trimStart();
      print(commandLine, true);
      if (!Object.hasOwn(commands, command)) {
        print(`Perintah tidak dikenal: ${command}. Ketik help.`);
      } else {
        const result = commands[command](args);
        if (result !== undefined) print(result);
      }
      shell.scrollTop = shell.scrollHeight;
    });
  }
};

const calculatorKeys = ["C", "⌫", "÷", "×", "7", "8", "9", "−", "4", "5", "6", "+", "1", "2", "3", "=", "0", "."];
export const calculator = {
  windowClass: "calculator-window",
  mount: ({ panel }) => setupCalculator(panel),
  name: "Calculator",
  icon: "calculator",
  content: `<div class="calculator">
    <input class="calculator-display" readonly aria-label="Hasil kalkulator" value="0">
    <div class="calculator-keys">${calculatorKeys.map(key => `<button type="button" data-key="${key}">${key}</button>`).join("")}</div>
  </div>`
};

function setupCalculator(panel) {
  const display = panel.querySelector(".calculator-display");
  const operators = {
    "+": (left, right) => left + right,
    "−": (left, right) => left - right,
    "×": (left, right) => left * right,
    "÷": (left, right) => left / right
  };
  let accumulator = null;
  let pendingOperator = null;
  let startNumber = true;

  function calculate(key) {
    if (key === "C") {
      display.value = "0";
      accumulator = pendingOperator = null;
      startNumber = true;
    } else if (key === "⌫") {
      if (!startNumber) display.value = display.value.slice(0, -1) || "0";
    } else if (key === "=" || Object.hasOwn(operators, key)) {
      if (display.value === "Error") return;
      const current = Number(display.value);
      const result = pendingOperator
        ? (startNumber ? accumulator : operators[pendingOperator](accumulator, current))
        : current;
      if (!Number.isFinite(result)) {
        display.value = "Error";
        accumulator = pendingOperator = null;
      } else {
        display.value = String(Number(result.toPrecision(12)));
        accumulator = result;
        pendingOperator = key === "=" ? null : key;
      }
      startNumber = true;
    } else {
      const value = startNumber ? "0" : display.value;
      if (key === ".") {
        if (!value.includes(".")) display.value = value + ".";
      } else if (value.length < 12) {
        display.value = value === "0" ? key : value + key;
      }
      startNumber = false;
    }
  }

  panel.querySelector(".calculator-keys").onclick = event => {
    const button = event.target.closest("button[data-key]");
    if (button) calculate(button.dataset.key);
  };
  panel.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" && event.target.matches("button")) return;
    const aliases = { Enter: "=", Escape: "C", Backspace: "⌫", "*": "×", "/": "÷", "-": "−" };
    const key = aliases[event.key] ?? event.key;
    if (calculatorKeys.includes(key)) {
      event.preventDefault();
      calculate(key);
    }
  });
}

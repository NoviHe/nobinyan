// Run in the browser console on a fresh, isolated preview origin.
(async () => {
  const key = "nyandows98.sticky-notes";
  if (localStorage.getItem(key) !== null) throw Error("Use an empty preview origin");
  const frame = document.createElement("iframe");
  frame.src = "/";
  const loaded = new Promise(resolve => frame.onload = resolve);
  document.body.append(frame);
  await loaded;
  const other = frame.contentDocument;
  async function check(label, condition) {
    for (let i = 0; i < 100; i++) {
      if (condition()) return;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw Error(label);
  }
  const editor = doc => doc.querySelector(".sticky-memo-window textarea");
  const saved = () => JSON.parse(localStorage.getItem(key));
  const write = Storage.prototype.setItem;
  try {
    for (const doc of [document, other]) {
      [...doc.querySelectorAll("button")].find(b => b.textContent === "Sticky Notes").click();
    }
    document.querySelector(".sticky-new").click();
    await check("create", () => other.querySelector(".sticky-list button"));
    other.querySelector(".sticky-list button").click();
    await new Promise(resolve => setTimeout(resolve, 20));
    editor(document).value = "tes";
    editor(document).dispatchEvent(new Event("input"));
    const color = other.querySelector(".sticky-tools select");
    color.selectedIndex = 2;
    color.dispatchEvent(new Event("change"));
    await check("sync", () => editor(other).value === "tes" &&
      document.querySelector(".sticky-tools select").selectedIndex === 2 && saved()[0].text === "tes");
    Storage.prototype.setItem = () => { throw new DOMException("Quota exceeded", "QuotaExceededError"); };
    document.querySelector(".sticky-tools button").click();
    const error = () => document.querySelector(".sticky-status:not([hidden])")?.textContent;
    await check("failed delete", () => error()?.includes("gagal dihapus") && saved().length === 1);
    editor(document).value = "draft";
    editor(document).dispatchEvent(new Event("input"));
    const close = document.querySelector(".sticky-memo-window .titlebar button:last-child");
    close.click();
    await check("failed close", () => error()?.includes("gagal disimpan") && editor(document).value === "draft");
    Storage.prototype.setItem = write;
    close.click();
    await check("retry", () => !editor(document) && editor(other).value === "draft");
    document.querySelector(".sticky-list button").click();
    other.querySelector(".sticky-tools button").click();
    await check("remote delete", () => !editor(document) && !editor(other) && saved().length === 0);
    document.querySelector(".sticky-new").click();
    await check("second memo", () => other.querySelector(".sticky-list button"));
    other.querySelector(".sticky-list button").click();
    Storage.prototype.setItem = () => { throw Error("Storage unavailable"); };
    editor(document).value = "keep me";
    editor(document).dispatchEvent(new Event("input"));
    await check("local draft", () => error()?.includes("gagal disimpan"));
    Storage.prototype.setItem = write;
    other.querySelector(".sticky-tools button").click();
    await check("preserve draft", () => error()?.includes("dihapus di tab lain") &&
      editor(document).value === "keep me" && editor(document).readOnly && saved().length === 0);
    return "PASS";
  } finally {
    Storage.prototype.setItem = write;
    frame.remove();
    localStorage.removeItem(key);
  }
})();

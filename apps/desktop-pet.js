import { desktopOptions } from "./desktop-preferences.js";

export function mountDesktopPet(desktop) {
  const pet = document.createElement("button");
  pet.type = "button";
  pet.className = "desktop-pet";
  pet.setAttribute("aria-label", "Sapa kucing Nyandows98");
  pet.innerHTML = '<img src="/assets/media/nyandows98.svg" alt=""><span role="status"></span>';
  const bubble = pet.querySelector("span");
  let timeout;
  pet.onclick = () => {
    bubble.textContent = "Nyan!";
    clearTimeout(timeout);
    timeout = setTimeout(() => { bubble.textContent = ""; }, 2200);
  };
  const sync = () => { pet.hidden = !desktopOptions().pet; };
  sync();
  window.addEventListener("nyan-desktop-options", sync);
  desktop.append(pet);
}

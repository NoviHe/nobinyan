import { openNyanfoxPath } from "./nyanfox.js";
import { profile } from "./profile.js";
import { desktopSound } from "./desktop-sound.js";

export const dialUp = {
  name: "Nyandows Dial-Up",
  icon: "nyanfox",
  windowClass: "dial-up-window",
  content: `<div class="dial-up-tools">
    <button type="button" class="dial-connect">Connect</button>
    <label><input type="checkbox"> Suara modem</label>
  </div>
  <p class="dial-status" role="status">Disconnected</p>
  <div class="dial-destinations" hidden>
    <button type="button">Blog</button><button type="button">Projects</button><button type="button">My Profile</button>
  </div>`,
  mount(entry, openApp) {
    const { panel } = entry;
    const connect = panel.querySelector(".dial-connect");
    const status = panel.querySelector(".dial-status");
    const destinations = panel.querySelector(".dial-destinations");
    const [blog, projects, myProfile] = destinations.querySelectorAll("button");
    let timeout;
    connect.onclick = () => {
      if (!destinations.hidden) {
        destinations.hidden = true;
        status.textContent = "Disconnected";
        connect.textContent = "Connect";
        return;
      }
      connect.disabled = true;
      status.textContent = "Dialing…";
      if (panel.querySelector("input").checked) desktopSound([440, 620, 960, 580, 1100, 760]);
      timeout = setTimeout(() => {
        destinations.hidden = false;
        status.textContent = "Connected";
        connect.textContent = "Disconnect";
        connect.disabled = false;
      }, 1100);
    };
    blog.onclick = () => openNyanfoxPath(openApp, "/blog");
    projects.onclick = () => openNyanfoxPath(openApp, "/projects");
    myProfile.onclick = () => openApp(profile);
    entry.stopDialing = () => clearTimeout(timeout);
  },
  unmount({ stopDialing }) {
    stopDialing();
  }
};

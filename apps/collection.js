import { mediaPlayer } from "./media-player.js";

export function renderJokeCollection(openApp) {
  const collection = document.createElement("div");
  collection.className = "files-grid files-root";
  collection.hidden = true;
  const music = document.createElement("button");
  music.type = "button";
  music.className = "project-folder";
  music.innerHTML = '<span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon media-player"></span></span>Music';
  music.onclick = () => openApp(mediaPlayer);
  collection.append(music);

  const errorWindows = Array.from({ length: 7 }, (_, index) => ({
    id: "rickroll-" + index,
    name: "Error",
    icon: "about",
    content: '<img class="rickroll-gif" src="/assets/media/rickroll.gif" alt="Rick Astley sedang menari">'
  }));
  for (const name of ["r35", "JAV", "Hen***"]) {
    const folder = document.createElement("button");
    folder.type = "button";
    folder.className = "project-folder";
    folder.innerHTML = '<span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon files"></span></span>';
    folder.append(name);
    folder.onclick = () => {
      errorWindows.forEach((app, index) => openApp(app, index === errorWindows.length - 1));
    };
    collection.append(folder);
  }
  return collection;
}

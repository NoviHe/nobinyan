let audio;

export function desktopSound(notes = [520, 780]) {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.085;
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(0.035, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.11);
    });
  } catch {
    // Aplikasi tetap bisa dipakai saat audio browser tidak tersedia.
  }
}

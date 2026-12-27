export class Sound {
  constructor() {
    this.music = new Audio('./snowlight.mp3')
    this.music.loop = true
    this.music.volume = 0.34
  }
  sync(active) {
    if (active) this.music.play().catch(() => {})
    else this.music.pause()
  }
  click(success) {
    try {
      this.ctx ??= new AudioContext()
      const ctx = this.ctx,
        osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        now = ctx.currentTime
      osc.frequency.setValueAtTime(success ? 980 : 570, now)
      osc.frequency.exponentialRampToValueAtTime(
        success ? 1350 : 360,
        now + 0.08,
      )
      gain.gain.setValueAtTime(0.052, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(now + 0.2)
    } catch {
      /* Audio may be disabled in an embed. */
    }
  }
}

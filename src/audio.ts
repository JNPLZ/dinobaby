// Web Audio API – synthesized chiptune sounds
// AudioContext is created lazily on first user interaction

let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  if (ctx.state === 'suspended') {
    ctx.resume()
  }
  return ctx
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainStart: number,
  gainEnd: number,
  startTime?: number
): void {
  const ac = getCtx()
  const osc = ac.createOscillator()
  const gain = ac.createGain()

  osc.connect(gain)
  gain.connect(ac.destination)

  osc.type = type
  osc.frequency.value = frequency

  const t = startTime ?? ac.currentTime
  gain.gain.setValueAtTime(gainStart, t)
  gain.gain.exponentialRampToValueAtTime(Math.max(gainEnd, 0.001), t + duration)

  osc.start(t)
  osc.stop(t + duration)
}

export function playJump(): void {
  const ac = getCtx()
  const osc = ac.createOscillator()
  const gain = ac.createGain()

  osc.connect(gain)
  gain.connect(ac.destination)

  osc.type = 'square'
  const t = ac.currentTime
  osc.frequency.setValueAtTime(200, t)
  osc.frequency.exponentialRampToValueAtTime(600, t + 0.08)

  gain.gain.setValueAtTime(0.18, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08)

  osc.start(t)
  osc.stop(t + 0.08)
}

export function playDuck(): void {
  const ac = getCtx()
  const osc = ac.createOscillator()
  const gain = ac.createGain()

  osc.connect(gain)
  gain.connect(ac.destination)

  osc.type = 'square'
  const t = ac.currentTime
  osc.frequency.setValueAtTime(400, t)
  osc.frequency.exponentialRampToValueAtTime(150, t + 0.06)

  gain.gain.setValueAtTime(0.15, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06)

  osc.start(t)
  osc.stop(t + 0.06)
}

export function playHit(): void {
  const ac = getCtx()

  // Noise burst via white noise buffer
  const bufferSize = ac.sampleRate * 0.2
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.3
  }

  const source = ac.createBufferSource()
  source.buffer = buffer

  const gain = ac.createGain()
  const t = ac.currentTime
  gain.gain.setValueAtTime(0.4, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)

  source.connect(gain)
  gain.connect(ac.destination)
  source.start(t)
  source.stop(t + 0.2)
}

export function playHatch(): void {
  const ac = getCtx()
  // C-E-G-C arpeggio
  const notes = [261.63, 329.63, 392.0, 523.25]
  const stepDuration = 0.1

  notes.forEach((freq, i) => {
    const t = ac.currentTime + i * stepDuration
    playTone(freq, stepDuration * 0.9, 'square', 0.2, 0.001, t)
  })
}

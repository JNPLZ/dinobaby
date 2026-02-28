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
  const t = ac.currentTime
  const dur = 0.18

  // Layer 1: square wave sweep – the main "boing"
  const osc1 = ac.createOscillator()
  const gain1 = ac.createGain()
  osc1.connect(gain1)
  gain1.connect(ac.destination)
  osc1.type = 'square'
  osc1.frequency.setValueAtTime(180, t)
  osc1.frequency.exponentialRampToValueAtTime(720, t + dur)
  gain1.gain.setValueAtTime(0.22, t)
  gain1.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc1.start(t)
  osc1.stop(t + dur)

  // Layer 2: triangle wave octave higher – adds sweetness
  const osc2 = ac.createOscillator()
  const gain2 = ac.createGain()
  osc2.connect(gain2)
  gain2.connect(ac.destination)
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(360, t)
  osc2.frequency.exponentialRampToValueAtTime(1440, t + dur)
  gain2.gain.setValueAtTime(0.10, t)
  gain2.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc2.start(t)
  osc2.stop(t + dur)
}

export function playDuck(): void {
  const ac = getCtx()
  const t = ac.currentTime
  const dur = 0.14

  // "Bwoop" – descending with a little bounce
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.type = 'square'
  osc.frequency.setValueAtTime(520, t)
  osc.frequency.setValueAtTime(300, t + 0.04)
  osc.frequency.exponentialRampToValueAtTime(140, t + dur)
  gain.gain.setValueAtTime(0.20, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc.start(t)
  osc.stop(t + dur)

  // Short accent blip at start
  const osc2 = ac.createOscillator()
  const gain2 = ac.createGain()
  osc2.connect(gain2)
  gain2.connect(ac.destination)
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(800, t)
  osc2.frequency.exponentialRampToValueAtTime(400, t + 0.05)
  gain2.gain.setValueAtTime(0.12, t)
  gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
  osc2.start(t)
  osc2.stop(t + 0.05)
}

export function playHit(): void {
  const ac = getCtx()
  const t = ac.currentTime

  // Noise burst
  const bufferSize = Math.floor(ac.sampleRate * 0.25)
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.35
  }
  const source = ac.createBufferSource()
  source.buffer = buffer
  const gainN = ac.createGain()
  gainN.gain.setValueAtTime(0.5, t)
  gainN.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
  source.connect(gainN)
  gainN.connect(ac.destination)
  source.start(t)
  source.stop(t + 0.25)

  // Descending "ouch" tone on top
  const osc = ac.createOscillator()
  const gainO = ac.createGain()
  osc.connect(gainO)
  gainO.connect(ac.destination)
  osc.type = 'square'
  osc.frequency.setValueAtTime(320, t)
  osc.frequency.exponentialRampToValueAtTime(80, t + 0.25)
  gainO.gain.setValueAtTime(0.28, t)
  gainO.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
  osc.start(t)
  osc.stop(t + 0.25)
}

export function playHatch(): void {
  const ac = getCtx()
  const t = ac.currentTime

  // Extended celebratory fanfare: C-E-G-C-E-G-C (two octaves, joyful)
  const melody = [261.63, 329.63, 392.0, 523.25, 659.25, 784.0, 1046.5]
  const step = 0.09

  melody.forEach((freq, i) => {
    const st = t + i * step
    // Square layer
    playTone(freq, step * 0.85, 'square', 0.22, 0.001, st)
    // Triangle layer (octave below for warmth)
    playTone(freq * 0.5, step * 0.85, 'triangle', 0.10, 0.001, st)
  })

  // Final chord burst (C major) after melody
  const chordTime = t + melody.length * step + 0.02
  const chord = [523.25, 659.25, 784.0]
  chord.forEach(freq => {
    playTone(freq, 0.35, 'triangle', 0.18, 0.001, chordTime)
  })
}

export function playPause(): void {
  const ac = getCtx()
  const t = ac.currentTime
  // Two short descending blips
  playTone(600, 0.07, 'square', 0.15, 0.001, t)
  playTone(400, 0.07, 'square', 0.15, 0.001, t + 0.09)
}

export function playResume(): void {
  const ac = getCtx()
  const t = ac.currentTime
  // Two short ascending blips
  playTone(400, 0.07, 'square', 0.15, 0.001, t)
  playTone(600, 0.07, 'square', 0.15, 0.001, t + 0.09)
}

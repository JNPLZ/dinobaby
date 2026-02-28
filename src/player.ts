// Brachiosaurus player – pixel art, physics, run/jump/duck states

export const DINO_COLORS = [
  '#4CAF50', // green
  '#2196F3', // blue
  '#9C27B0', // purple
  '#FF9800', // orange
  '#00BCD4', // cyan
  '#F44336', // red
  '#FFEB3B', // yellow
  '#E91E63', // pink
]

export type PlayerState = 'running' | 'jumping' | 'ducking'

const GRAVITY = 0.55
const JUMP_VY = -13
const X_POS = 120

export class Player {
  x: number = X_POS
  y: number = 0
  vy: number = 0
  state: PlayerState = 'running'
  color: string

  private walkFrame = 0
  private walkTimer = 0
  private readonly WALK_FRAMES = 4
  private readonly WALK_FRAME_TICKS = 8

  // Dimensions
  readonly bodyW = 50
  readonly bodyH = 28
  readonly neckW = 10
  readonly neckH = 45
  readonly headW = 22
  readonly headH = 14

  private groundY: number

  // Blink state (for hit freeze)
  visible = true

  constructor(groundY: number, color?: string) {
    this.groundY = groundY
    this.color = color ?? DINO_COLORS[Math.floor(Math.random() * DINO_COLORS.length)]
    this.y = groundY - this.bodyH
  }

  jump(): void {
    if (this.state === 'running') {
      this.state = 'jumping'
      this.vy = JUMP_VY
    }
  }

  duck(active: boolean): void {
    if (this.state === 'jumping') return
    this.state = active ? 'ducking' : 'running'
  }

  update(): void {
    // Physics
    if (this.state === 'jumping') {
      this.vy += GRAVITY
      this.y += this.vy
      const landY = this.groundY - this.bodyH
      if (this.y >= landY) {
        this.y = landY
        this.vy = 0
        this.state = 'running'
      }
    } else {
      this.y = this.groundY - this.bodyH
    }

    // Walk animation
    this.walkTimer++
    if (this.walkTimer >= this.WALK_FRAME_TICKS) {
      this.walkTimer = 0
      this.walkFrame = (this.walkFrame + 1) % this.WALK_FRAMES
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()
    ctx.translate(this.x, this.y)

    if (this.state === 'ducking') {
      this.drawDucking(ctx)
    } else {
      this.drawStanding(ctx)
    }

    ctx.restore()
  }

  private drawStanding(ctx: CanvasRenderingContext2D): void {
    const c = this.color
    const darkC = this.darken(c)

    // Tail (behind body)
    ctx.strokeStyle = c
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(0, this.bodyH * 0.5)
    ctx.lineTo(-18, this.bodyH * 0.3)
    ctx.lineTo(-28, this.bodyH * 0.6)
    ctx.stroke()

    // Legs (4 legs, alternating animation)
    this.drawLegs(ctx, c, darkC, false)

    // Body
    ctx.fillStyle = c
    ctx.fillRect(0, 0, this.bodyW, this.bodyH)

    // Body shading
    ctx.fillStyle = darkC
    ctx.fillRect(0, 0, this.bodyW, 4)
    ctx.fillRect(0, this.bodyH - 4, this.bodyW, 4)

    // Spots
    ctx.fillStyle = this.lighten(c)
    ctx.fillRect(8, 6, 8, 6)
    ctx.fillRect(22, 10, 6, 5)
    ctx.fillRect(36, 6, 7, 6)

    // Neck (senkrecht)
    const neckX = this.bodyW - this.neckW - 5
    ctx.fillStyle = c
    ctx.fillRect(neckX, -this.neckH, this.neckW, this.neckH + 4)

    // Head
    const headX = neckX - (this.headW - this.neckW) / 2
    const headY = -this.neckH - this.headH + 2
    ctx.fillStyle = c
    ctx.fillRect(headX, headY, this.headW, this.headH)

    // Eye
    ctx.fillStyle = '#000'
    ctx.fillRect(headX + this.headW - 6, headY + 3, 4, 4)
    // Eye shine
    ctx.fillStyle = '#fff'
    ctx.fillRect(headX + this.headW - 5, headY + 4, 2, 2)

    // Mouth (small nostril/smile)
    ctx.fillStyle = darkC
    ctx.fillRect(headX + this.headW - 3, headY + this.headH - 4, 3, 2)
  }

  private drawDucking(ctx: CanvasRenderingContext2D): void {
    const c = this.color
    const darkC = this.darken(c)

    // Tail
    ctx.strokeStyle = c
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(0, this.bodyH * 0.5)
    ctx.lineTo(-18, this.bodyH * 0.3)
    ctx.lineTo(-28, this.bodyH * 0.6)
    ctx.stroke()

    // Legs (ducking – shorter)
    this.drawLegs(ctx, c, darkC, true)

    // Body
    ctx.fillStyle = c
    ctx.fillRect(0, 0, this.bodyW, this.bodyH)
    ctx.fillStyle = darkC
    ctx.fillRect(0, 0, this.bodyW, 4)

    // Neck + head laid horizontal (forward)
    const neckLen = this.neckH
    ctx.fillStyle = c
    // Neck going right
    ctx.fillRect(this.bodyW - 4, -8, neckLen * 0.7, this.neckW)

    // Head at the end of horizontal neck
    const headStartX = this.bodyW - 4 + neckLen * 0.7
    ctx.fillRect(headStartX, -12, this.headW, this.headH)

    // Eye
    ctx.fillStyle = '#000'
    ctx.fillRect(headStartX + this.headW - 6, -12 + 3, 4, 4)
    ctx.fillStyle = '#fff'
    ctx.fillRect(headStartX + this.headW - 5, -12 + 4, 2, 2)

    // Mouth
    ctx.fillStyle = darkC
    ctx.fillRect(headStartX + this.headW - 3, -12 + this.headH - 4, 3, 2)
  }

  private drawLegs(
    ctx: CanvasRenderingContext2D,
    c: string,
    darkC: string,
    ducking: boolean
  ): void {
    const legH = ducking ? 12 : 20
    const legW = 9
    const frame = this.walkFrame

    // Front legs (x ~35)
    // Back legs (x ~10)
    const positions = [
      { x: 10, front: false },
      { x: 22, front: false },
      { x: 32, front: true },
      { x: 43, front: true },
    ]

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i]
      const phase = (frame + i) % 4
      const offset = phase < 2 ? -3 : 3

      ctx.fillStyle = i % 2 === 0 ? c : darkC
      ctx.fillRect(pos.x, this.bodyH + offset, legW, legH - Math.abs(offset))

      // Foot
      ctx.fillStyle = darkC
      ctx.fillRect(pos.x - 1, this.bodyH + legH - 3 + offset, legW + 4, 5)
    }
  }

  private darken(hex: string): string {
    // Simple darkening by reducing brightness
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const factor = 0.65
    return `rgb(${Math.floor(r * factor)},${Math.floor(g * factor)},${Math.floor(b * factor)})`
  }

  private lighten(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const factor = 1.3
    return `rgb(${Math.min(255, Math.floor(r * factor))},${Math.min(255, Math.floor(g * factor))},${Math.min(255, Math.floor(b * factor))})`
  }

  // Hitbox (60% of sprite for forgiving collisions)
  getHitbox(): { x: number; y: number; w: number; h: number } {
    if (this.state === 'ducking') {
      // When ducking: body + horizontal neck/head (wider, lower)
      const totalW = this.bodyW + this.neckH * 0.7 + this.headW
      return {
        x: this.x + this.bodyW * 0.1,
        y: this.y + this.bodyH * 0.1,
        w: totalW * 0.6,
        h: this.bodyH * 0.8,
      }
    } else {
      // Standing/jumping: body + neck + head
      const totalH = this.bodyH + this.neckH + this.headH
      return {
        x: this.x + this.bodyW * 0.15,
        y: this.y - this.neckH - this.headH + totalH * 0.1,
        w: this.bodyW * 0.7,
        h: totalH * 0.6,
      }
    }
  }

  setColor(color: string): void {
    this.color = color
  }

  resetPosition(): void {
    this.y = this.groundY - this.bodyH
    this.vy = 0
    this.state = 'running'
    this.visible = true
  }
}

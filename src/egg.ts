// Egg display – 0–3 cracks + hatching animation

export class EggDisplay {
  private x = 18
  private y = 15
  private w = 35
  private h = 45

  // Hatching animation state
  private hatching = false
  private hatchFrame = 0
  private hatchTimer = 0
  private readonly HATCH_FRAMES = 6
  private readonly HATCH_FRAME_DURATION = 80 // ms per frame
  private onHatchComplete: (() => void) | null = null

  constructor() {}

  // cracks: 0 (fresh) to 3 (all cracked → hatch)
  draw(ctx: CanvasRenderingContext2D, cracks: number, dinoColor: string): void {
    if (this.hatching) {
      this.drawHatching(ctx, dinoColor)
      return
    }
    this.drawEgg(ctx, cracks)
  }

  private drawEgg(ctx: CanvasRenderingContext2D, cracks: number): void {
    const { x, y, w, h } = this

    // Egg body (oval-ish using bezier)
    ctx.save()
    ctx.beginPath()
    // Simple egg shape: wider bottom
    ctx.moveTo(x + w / 2, y)
    ctx.bezierCurveTo(x + w, y, x + w, y + h * 0.6, x + w / 2, y + h)
    ctx.bezierCurveTo(x, y + h * 0.6, x, y, x + w / 2, y)
    ctx.fillStyle = '#f5e6a0'
    ctx.fill()
    ctx.strokeStyle = '#c8b87a'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()

    // Draw cracks
    if (cracks >= 1) {
      this.drawCrack1(ctx)
    }
    if (cracks >= 2) {
      this.drawCrack2(ctx)
    }
    if (cracks >= 3) {
      this.drawCrack3(ctx)
    }
  }

  private drawCrack1(ctx: CanvasRenderingContext2D): void {
    const { x, y, w, h } = this
    ctx.save()
    ctx.strokeStyle = '#8b7355'
    ctx.lineWidth = 2
    ctx.beginPath()
    // Zigzag crack near top-center
    ctx.moveTo(x + w / 2, y + h * 0.2)
    ctx.lineTo(x + w / 2 - 4, y + h * 0.3)
    ctx.lineTo(x + w / 2 + 3, y + h * 0.38)
    ctx.lineTo(x + w / 2 - 2, y + h * 0.45)
    ctx.stroke()
    ctx.restore()
  }

  private drawCrack2(ctx: CanvasRenderingContext2D): void {
    const { x, y, w, h } = this
    ctx.save()
    ctx.strokeStyle = '#8b7355'
    ctx.lineWidth = 2
    ctx.beginPath()
    // Second crack going left
    ctx.moveTo(x + w / 2 - 2, y + h * 0.35)
    ctx.lineTo(x + w / 2 - 8, y + h * 0.42)
    ctx.lineTo(x + w / 2 - 5, y + h * 0.5)
    ctx.stroke()
    ctx.restore()
  }

  private drawCrack3(ctx: CanvasRenderingContext2D): void {
    const { x, y, w, h } = this
    ctx.save()
    ctx.strokeStyle = '#8b7355'
    ctx.lineWidth = 2
    ctx.beginPath()
    // Third crack going right
    ctx.moveTo(x + w / 2 + 3, y + h * 0.38)
    ctx.lineTo(x + w / 2 + 9, y + h * 0.45)
    ctx.lineTo(x + w / 2 + 6, y + h * 0.55)
    ctx.stroke()
    ctx.restore()
  }

  private drawHatching(ctx: CanvasRenderingContext2D, dinoColor: string): void {
    const { x, y, w, h } = this
    const f = this.hatchFrame

    if (f < 2) {
      // Egg shaking
      const shake = f % 2 === 0 ? -2 : 2
      ctx.save()
      ctx.translate(shake, 0)
      this.drawEgg(ctx, 3)
      ctx.restore()
    } else if (f < 4) {
      // Egg splitting – top half flies up
      const offset = (f - 2) * 8
      ctx.save()
      // Bottom half
      ctx.beginPath()
      ctx.moveTo(x + w / 2, y + h * 0.5)
      ctx.bezierCurveTo(x + w, y + h * 0.6, x + w, y + h, x + w / 2, y + h)
      ctx.bezierCurveTo(x, y + h, x, y + h * 0.6, x + w / 2, y + h * 0.5)
      ctx.fillStyle = '#f5e6a0'
      ctx.fill()
      ctx.strokeStyle = '#c8b87a'
      ctx.lineWidth = 2
      ctx.stroke()
      // Top half floating up
      ctx.save()
      ctx.translate(0, -offset)
      ctx.beginPath()
      ctx.moveTo(x + w / 2, y + h * 0.5)
      ctx.bezierCurveTo(x + w, y + h * 0.5, x + w, y, x + w / 2, y)
      ctx.bezierCurveTo(x, y, x, y + h * 0.5, x + w / 2, y + h * 0.5)
      ctx.fillStyle = '#f5e6a0'
      ctx.fill()
      ctx.strokeStyle = '#c8b87a'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()
      ctx.restore()
    } else {
      // Baby dino emerges
      const dinoSize = Math.min((f - 3) * 5, 20)
      // Draw shell fragments
      ctx.save()
      ctx.fillStyle = '#f5e6a0'
      ctx.fillRect(x + 2, y + h * 0.7, 12, 8)
      ctx.fillRect(x + w - 14, y + h * 0.6, 12, 8)
      ctx.restore()
      // Baby dino
      ctx.save()
      ctx.fillStyle = dinoColor
      const cx = x + w / 2
      const cy = y + h * 0.5
      ctx.fillRect(cx - dinoSize / 2, cy - dinoSize / 2, dinoSize, dinoSize * 0.6)
      ctx.fillRect(cx - 2, cy - dinoSize * 0.9, 4, dinoSize * 0.5)
      // Eye
      ctx.fillStyle = '#000'
      ctx.fillRect(cx + 1, cy - dinoSize * 0.8, 2, 2)
      ctx.restore()
    }
  }

  startHatching(onComplete: () => void): void {
    this.hatching = true
    this.hatchFrame = 0
    this.hatchTimer = 0
    this.onHatchComplete = onComplete
  }

  update(dt: number): void {
    if (!this.hatching) return
    this.hatchTimer += dt
    if (this.hatchTimer >= this.HATCH_FRAME_DURATION) {
      this.hatchTimer = 0
      this.hatchFrame++
      if (this.hatchFrame >= this.HATCH_FRAMES) {
        this.hatching = false
        this.hatchFrame = 0
        this.onHatchComplete?.()
        this.onHatchComplete = null
      }
    }
  }

  isHatching(): boolean {
    return this.hatching
  }

  reset(): void {
    this.hatching = false
    this.hatchFrame = 0
    this.hatchTimer = 0
  }
}

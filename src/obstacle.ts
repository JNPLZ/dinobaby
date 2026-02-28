// Obstacles: Tunnel (duck required) and CarnivoreRex (jump required)

const CANVAS_W = 800
const GROUND_Y = 270

export interface Hitbox {
  x: number
  y: number
  w: number
  h: number
}

// ─── Tunnel ─────────────────────────────────────────────────────────────────

export class Tunnel {
  x: number
  readonly w = 90
  readonly openingH = 68 // opening height — player must duck
  readonly wallH = 50    // stone wall above opening

  constructor(x: number) {
    this.x = x
  }

  update(speed: number): void {
    this.x -= speed
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const { x, w, openingH, wallH } = this
    const groundY = GROUND_Y

    // Stone arch (dark brown/gray)
    // Left wall
    ctx.fillStyle = '#7a6a55'
    ctx.fillRect(x, groundY - openingH - wallH, w * 0.2, wallH + openingH)

    // Right wall
    ctx.fillRect(x + w * 0.8, groundY - openingH - wallH, w * 0.2, wallH + openingH)

    // Top arch / lintel
    ctx.fillStyle = '#8b7a66'
    ctx.fillRect(x, groundY - openingH - wallH, w, wallH)

    // Stone texture – horizontal lines
    ctx.fillStyle = '#6a5a44'
    for (let row = 0; row < 3; row++) {
      ctx.fillRect(x, groundY - openingH - wallH + row * 14 + 4, w, 3)
    }

    // Stone texture – vertical brick divisions on walls
    ctx.fillStyle = '#6a5a44'
    ctx.fillRect(x + 8, groundY - openingH - wallH, 3, wallH + openingH)
    ctx.fillRect(x + w - 11, groundY - openingH - wallH, 3, wallH + openingH)
    ctx.fillRect(x + w * 0.3, groundY - openingH - wallH, 3, wallH)
    ctx.fillRect(x + w * 0.65, groundY - openingH - wallH, 3, wallH)

    // Dark opening
    ctx.fillStyle = '#1a1020'
    ctx.fillRect(x + w * 0.2, groundY - openingH, w * 0.6, openingH)

    // Ground in tunnel (slightly lighter)
    ctx.fillStyle = '#5a4a30'
    ctx.fillRect(x + w * 0.2, groundY - 4, w * 0.6, 4)

    // Moss/green patches on top
    ctx.fillStyle = '#4a7a4a'
    ctx.fillRect(x + 2, groundY - openingH - wallH, 12, 5)
    ctx.fillRect(x + w - 18, groundY - openingH - wallH, 12, 4)
    ctx.fillRect(x + w * 0.4, groundY - openingH - wallH, 15, 3)
  }

  // Tunnel collision: player hits if NOT ducking (head above opening)
  // Returns the top of the opening
  getTopHitbox(): Hitbox {
    return {
      x: this.x + this.w * 0.2,
      y: GROUND_Y - this.openingH - this.wallH,
      w: this.w * 0.6,
      h: this.wallH,
    }
  }

  // Side walls hitbox
  getWallHitboxes(): Hitbox[] {
    return [
      {
        x: this.x,
        y: GROUND_Y - this.openingH,
        w: this.w * 0.2,
        h: this.openingH,
      },
      {
        x: this.x + this.w * 0.8,
        y: GROUND_Y - this.openingH,
        w: this.w * 0.2,
        h: this.openingH,
      },
    ]
  }

  isOffscreen(): boolean {
    return this.x + this.w < 0
  }
}

// ─── CarnivoreRex ────────────────────────────────────────────────────────────

export class CarnivoreRex {
  x: number
  readonly w = 55
  readonly h = 60

  private walkFrame = 0
  private walkTimer = 0

  constructor(x: number) {
    this.x = x
  }

  update(speed: number): void {
    this.x -= speed

    this.walkTimer++
    if (this.walkTimer >= 6) {
      this.walkTimer = 0
      this.walkFrame = (this.walkFrame + 1) % 4
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const { x, h } = this
    const groundY = GROUND_Y
    const baseY = groundY - h

    ctx.save()
    ctx.translate(x, baseY)

    // Legs (animated)
    const legPhase = this.walkFrame
    const leg1Offset = legPhase < 2 ? -4 : 4
    const leg2Offset = legPhase < 2 ? 4 : -4

    ctx.fillStyle = '#cc4422'
    // Back leg
    ctx.fillRect(8, h - 20 + leg2Offset, 12, 20 - Math.abs(leg2Offset))
    ctx.fillRect(6, h - 2, 14, 6) // foot

    // Front leg
    ctx.fillRect(28, h - 20 + leg1Offset, 12, 20 - Math.abs(leg1Offset))
    ctx.fillRect(26, h - 2, 14, 6) // foot

    // Tail (sticking out to the left)
    ctx.strokeStyle = '#cc4422'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(5, h * 0.55)
    ctx.lineTo(-15, h * 0.45)
    ctx.lineTo(-22, h * 0.6)
    ctx.stroke()

    // Body (main rectangle)
    ctx.fillStyle = '#dd5533'
    ctx.fillRect(5, h * 0.25, this.w - 8, h * 0.55)

    // Body shading
    ctx.fillStyle = '#cc4422'
    ctx.fillRect(5, h * 0.25, this.w - 8, 5)
    ctx.fillRect(5, h * 0.75, this.w - 8, 5)

    // Scales/spots
    ctx.fillStyle = '#ee7755'
    ctx.fillRect(12, h * 0.3, 8, 6)
    ctx.fillRect(24, h * 0.35, 7, 5)
    ctx.fillRect(36, h * 0.3, 8, 6)

    // Small arms (T-Rex characteristic)
    ctx.fillStyle = '#cc4422'
    ctx.fillRect(this.w - 12, h * 0.32, 10, 7)
    ctx.fillRect(this.w - 8, h * 0.39, 6, 10) // lower arm
    // Claws
    ctx.fillStyle = '#222'
    ctx.fillRect(this.w - 8, h * 0.48, 3, 4)
    ctx.fillRect(this.w - 5, h * 0.48, 3, 4)

    // Head (on top-right)
    const headW = 28
    const headH = 22
    const headX = this.w - headW - 2
    const headY = h * 0.05

    ctx.fillStyle = '#dd5533'
    ctx.fillRect(headX, headY, headW, headH)

    // Head top ridge
    ctx.fillStyle = '#cc4422'
    ctx.fillRect(headX, headY, headW, 4)

    // Eye (round, cute)
    ctx.fillStyle = '#fff'
    ctx.fillRect(headX + 4, headY + 5, 8, 8)
    ctx.fillStyle = '#000'
    ctx.fillRect(headX + 6, headY + 7, 4, 4)
    ctx.fillStyle = '#fff'
    ctx.fillRect(headX + 7, headY + 7, 2, 2)

    // Snout / Jaw
    ctx.fillStyle = '#dd5533'
    ctx.fillRect(headX + headW - 4, headY + headH * 0.5, 10, 10)

    // Teeth (cute small)
    ctx.fillStyle = '#fff'
    ctx.fillRect(headX + headW, headY + headH * 0.5, 4, 5)
    ctx.fillRect(headX + headW + 5, headY + headH * 0.5 + 2, 4, 4)

    // Mouth line
    ctx.strokeStyle = '#aa3311'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(headX + headW - 4, headY + headH * 0.5 + 5)
    ctx.lineTo(headX + headW + 12, headY + headH * 0.5 + 5)
    ctx.stroke()

    ctx.restore()
  }

  getHitbox(): Hitbox {
    return {
      x: this.x + 8,
      y: GROUND_Y - this.h + 5,
      w: (this.w - 16) * 0.6,
      h: (this.h - 10) * 0.6,
    }
  }

  isOffscreen(): boolean {
    return this.x + this.w < 0
  }
}

// ─── ObstacleManager ─────────────────────────────────────────────────────────

export class ObstacleManager {
  tunnels: Tunnel[] = []
  rexes: CarnivoreRex[] = []

  private spawnTimer = 0
  private spawnInterval = 5000  // ms, starts at 5s
  private readonly MIN_INTERVAL = 3000

  private lastObstacleX = CANVAS_W + 600

  reset(): void {
    this.tunnels = []
    this.rexes = []
    this.spawnTimer = 0
    this.spawnInterval = 5000
    this.lastObstacleX = CANVAS_W + 600
  }

  update(dt: number, speed: number, elapsedSeconds: number): void {
    // Increase difficulty slowly
    this.spawnInterval = Math.max(
      this.MIN_INTERVAL,
      5000 - Math.max(0, elapsedSeconds - 15) * 30
    )

    this.spawnTimer += dt
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0

      // Enforce minimum gap
      const lastX = Math.max(this.lastObstacleX, ...this.allX())
      if (lastX > CANVAS_W - 600) {
        // Too close, delay
        this.spawnTimer = this.spawnInterval * 0.7
        return
      }

      this.spawnObstacle()
    }

    // Update existing obstacles
    for (const t of this.tunnels) t.update(speed)
    for (const r of this.rexes) r.update(speed)

    // Track rightmost position
    this.lastObstacleX = Math.max(0, ...this.allX())

    // Remove off-screen
    this.tunnels = this.tunnels.filter(t => !t.isOffscreen())
    this.rexes = this.rexes.filter(r => !r.isOffscreen())
  }

  private allX(): number[] {
    return [
      ...this.tunnels.map(t => t.x),
      ...this.rexes.map(r => r.x),
    ]
  }

  private spawnObstacle(): void {
    const spawnX = CANVAS_W + 20
    if (Math.random() < 0.5) {
      this.tunnels.push(new Tunnel(spawnX))
    } else {
      this.rexes.push(new CarnivoreRex(spawnX))
    }
    this.lastObstacleX = spawnX
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const t of this.tunnels) t.draw(ctx)
    for (const r of this.rexes) r.draw(ctx)
  }
}

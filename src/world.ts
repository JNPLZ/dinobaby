// Scrolling world: sky, parallax mountains, bushes, ground

const CANVAS_W = 800
const CANVAS_H = 320
const GROUND_Y = 270

interface Mountain {
  x: number
  y: number
  w: number
  h: number
  color: string
}

interface Bush {
  x: number
  y: number
  w: number
  h: number
  color: string
  type: number
}

interface GroundTile {
  x: number
}

export class World {
  private scrollX = 0
  private mountains: Mountain[] = []
  private bushes: Bush[] = []
  private groundTiles: GroundTile[] = []

  constructor() {
    this.initMountains()
    this.initBushes()
    this.initGroundTiles()
  }

  private initMountains(): void {
    const colors = ['#8899cc', '#9977bb', '#7799bb', '#aabbdd']
    for (let x = 0; x < CANVAS_W + 400; x += 80 + Math.floor(Math.random() * 60)) {
      this.mountains.push({
        x,
        y: GROUND_Y - 40 - Math.floor(Math.random() * 60),
        w: 60 + Math.floor(Math.random() * 80),
        h: 40 + Math.floor(Math.random() * 60),
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }
  }

  private initBushes(): void {
    const colors = ['#44aa44', '#339933', '#55bb33', '#228822']
    for (let x = 100; x < CANVAS_W + 600; x += 120 + Math.floor(Math.random() * 100)) {
      this.bushes.push({
        x,
        y: GROUND_Y - 4,
        w: 24 + Math.floor(Math.random() * 20),
        h: 12 + Math.floor(Math.random() * 10),
        color: colors[Math.floor(Math.random() * colors.length)],
        type: Math.floor(Math.random() * 3),
      })
    }
  }

  private initGroundTiles(): void {
    for (let x = 0; x < CANVAS_W + 32; x += 16) {
      this.groundTiles.push({ x })
    }
  }

  update(speed: number): void {
    this.scrollX += speed

    // Scroll mountains (parallax 0.3×)
    for (const m of this.mountains) {
      m.x -= speed * 0.3
      if (m.x + m.w < 0) {
        m.x = CANVAS_W + m.w
      }
    }

    // Scroll bushes (parallax 0.7×)
    for (const b of this.bushes) {
      b.x -= speed * 0.7
      if (b.x + b.w < 0) {
        b.x = CANVAS_W + b.w
      }
    }

    // Scroll ground tiles (1×)
    for (const t of this.groundTiles) {
      t.x -= speed
      if (t.x < -16) {
        t.x += (CANVAS_W + 32)
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y)
    sky.addColorStop(0, '#87CEEB')
    sky.addColorStop(1, '#b8e0f0')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, CANVAS_W, GROUND_Y)

    // Mountains
    for (const m of this.mountains) {
      this.drawMountain(ctx, m)
    }

    // Bushes
    for (const b of this.bushes) {
      this.drawBush(ctx, b)
    }

    // Ground base
    ctx.fillStyle = '#8b6914'
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y)

    // Grass strip
    ctx.fillStyle = '#4a9a30'
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 6)

    // Ground texture tiles
    ctx.fillStyle = '#7a5c12'
    for (const t of this.groundTiles) {
      // Small pixel chunks
      ctx.fillRect(t.x, GROUND_Y + 8, 8, 4)
      ctx.fillRect(t.x + 10, GROUND_Y + 14, 6, 3)
    }
  }

  private drawMountain(ctx: CanvasRenderingContext2D, m: Mountain): void {
    ctx.save()
    ctx.fillStyle = m.color

    // Pixel-art triangle mountain
    ctx.beginPath()
    ctx.moveTo(m.x + m.w / 2, m.y)
    ctx.lineTo(m.x + m.w, m.y + m.h)
    ctx.lineTo(m.x, m.y + m.h)
    ctx.closePath()
    ctx.fill()

    // Snowy tip (lighter color)
    ctx.fillStyle = '#ddeeff'
    const tipH = m.h * 0.25
    const tipW = m.w * 0.25
    ctx.beginPath()
    ctx.moveTo(m.x + m.w / 2, m.y)
    ctx.lineTo(m.x + m.w / 2 + tipW, m.y + tipH)
    ctx.lineTo(m.x + m.w / 2 - tipW, m.y + tipH)
    ctx.closePath()
    ctx.fill()

    ctx.restore()
  }

  private drawBush(ctx: CanvasRenderingContext2D, b: Bush): void {
    ctx.save()
    ctx.fillStyle = b.color

    if (b.type === 0) {
      // Round bush
      ctx.beginPath()
      ctx.arc(b.x + b.w / 2, b.y - b.h / 2, b.w / 2, 0, Math.PI * 2)
      ctx.fill()
      // Second ball
      ctx.beginPath()
      ctx.arc(b.x + b.w * 0.25, b.y - b.h * 0.35, b.w * 0.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(b.x + b.w * 0.75, b.y - b.h * 0.3, b.w * 0.3, 0, Math.PI * 2)
      ctx.fill()
    } else if (b.type === 1) {
      // Pixel tree
      ctx.fillRect(b.x + b.w / 2 - 3, b.y - b.h, 6, b.h * 0.5)
      ctx.fillStyle = '#228822'
      ctx.beginPath()
      ctx.moveTo(b.x + b.w / 2, b.y - b.h)
      ctx.lineTo(b.x + b.w, b.y - b.h * 0.4)
      ctx.lineTo(b.x, b.y - b.h * 0.4)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(b.x + b.w / 2, b.y - b.h * 1.3)
      ctx.lineTo(b.x + b.w * 0.8, b.y - b.h * 0.7)
      ctx.lineTo(b.x + b.w * 0.2, b.y - b.h * 0.7)
      ctx.closePath()
      ctx.fill()
    } else {
      // Simple rectangle bush
      ctx.fillRect(b.x, b.y - b.h, b.w, b.h)
      ctx.fillStyle = '#339933'
      ctx.fillRect(b.x + 2, b.y - b.h - 4, b.w * 0.4, b.h * 0.5)
      ctx.fillRect(b.x + b.w * 0.5, b.y - b.h - 6, b.w * 0.3, b.h * 0.6)
    }

    ctx.restore()
  }

  getGroundY(): number {
    return GROUND_Y
  }
}

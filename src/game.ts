// Game loop, state machine, score, collision detection

import { Player, DINO_COLORS } from './player'
import { ObstacleManager, Tunnel, CarnivoreRex } from './obstacle'
import { World } from './world'
import { EggDisplay } from './egg'
import { playJump, playDuck, playHit, playHatch, playPause, playResume } from './audio'

const CANVAS_W = 800
const CANVAS_H = 320
const GROUND_Y = 270

// Start speed (very slow for kids)
const BASE_SPEED = 2.5
// Max speed
const MAX_SPEED = 4.0

type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'HIT_FREEZE' | 'ROUND_END' | 'HATCHING'

export class Game {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D

  private state: GameState = 'READY'
  private world: World
  private player: Player
  private obstacles: ObstacleManager
  private eggDisplay: EggDisplay

  private lives = 3    // cracks remaining (0 = hatch)
  private hits = 0     // hits taken

  private speed = BASE_SPEED
  private elapsedMs = 0       // ms played this run
  private sessionMs = 0       // total ms this egg session

  private hitFreezeTimer = 0
  private readonly HIT_FREEZE_DURATION = 500 // ms
  private blinkTimer = 0

  private roundEndTimer = 0
  private readonly ROUND_END_DURATION = 2500

  private keys: Set<string> = new Set()
  private prevKeys: Set<string> = new Set()

  private isTouchDevice: boolean

  constructor(canvas: HTMLCanvasElement) {
    this.isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.world = new World()
    this.player = new Player(GROUND_Y)
    this.obstacles = new ObstacleManager()
    this.eggDisplay = new EggDisplay()

    this.setupInput()
  }

  /** Virtuelle Taste drücken (für Touch-Buttons) */
  public virtualKeyDown(code: string): void {
    this.keys.add(code)
  }

  /** Virtuelle Taste loslassen (für Touch-Buttons) */
  public virtualKeyUp(code: string): void {
    this.keys.delete(code)
  }

  /** Tippen auf den Canvas startet das Spiel im READY-Zustand */
  public tapToStart(): void {
    if (this.state === 'READY') {
      this.startNewRun()
    }
  }

  private setupInput(): void {
    window.addEventListener('keydown', e => {
      this.keys.add(e.code)
      // Prevent scrolling with arrow keys / space
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        e.preventDefault()
      }
    })
    window.addEventListener('keyup', e => {
      this.keys.delete(e.code)
    })
  }

  private isJustPressed(code: string): boolean {
    return this.keys.has(code) && !this.prevKeys.has(code)
  }

  private startNewRun(): void {
    this.state = 'PLAYING'
    this.speed = BASE_SPEED
    this.elapsedMs = 0
    this.player.resetPosition()
    this.obstacles.reset()
  }

  private startNewSession(): void {
    // Pick a new random color after hatching
    const newColor = DINO_COLORS[Math.floor(Math.random() * DINO_COLORS.length)]
    this.player.setColor(newColor)
    this.hits = 0
    this.sessionMs = 0
    this.eggDisplay.reset()
    this.startNewRun()
  }

  update(dt: number): void {
    const prevKeys = new Set(this.prevKeys)

    switch (this.state) {
      case 'READY':
        this.updateReady()
        break
      case 'PLAYING':
        this.updatePlaying(dt)
        break
      case 'PAUSED':
        this.updatePaused()
        break
      case 'HIT_FREEZE':
        this.updateHitFreeze(dt)
        break
      case 'ROUND_END':
        this.updateRoundEnd(dt)
        break
      case 'HATCHING':
        this.updateHatching(dt)
        break
    }

    // Save prev keys
    this.prevKeys = new Set(this.keys)
  }

  private updateReady(): void {
    if (this.isJustPressed('ArrowUp') || this.isJustPressed('Space')) {
      this.startNewRun()
    }
  }

  private updatePaused(): void {
    if (this.isJustPressed('Space') || this.isJustPressed('Escape')) {
      playResume()
      this.state = 'PLAYING'
    }
  }

  private updatePlaying(dt: number): void {
    // Pause toggle: Space pauses, ↑ is jump-only
    if (this.isJustPressed('Space') || this.isJustPressed('Escape')) {
      playPause()
      this.state = 'PAUSED'
      this.prevKeys = new Set(this.keys) // consume keypress
      return
    }

    this.elapsedMs += dt
    this.sessionMs += dt

    // No speed increase in first 15 seconds
    if (this.elapsedMs > 15000) {
      const t = (this.elapsedMs - 15000) / 1000
      this.speed = Math.min(MAX_SPEED, BASE_SPEED + t * 0.04)
    }

    // Input – jump only via ↑, Space is now pause
    const jumpPressed = this.isJustPressed('ArrowUp')
    const duckHeld = this.keys.has('ArrowDown')

    if (jumpPressed && !duckHeld) {
      this.player.jump()
      playJump()
    }

    const wasDucking = this.player.state === 'ducking'
    if (duckHeld && this.player.state !== 'jumping') {
      if (!wasDucking) playDuck()
      this.player.duck(true)
    } else {
      this.player.duck(false)
    }

    this.player.update()
    this.world.update(this.speed)
    this.obstacles.update(dt, this.speed, this.elapsedMs / 1000)
    this.eggDisplay.update(dt)

    // Collision detection
    this.checkCollisions()
  }

  private updateHitFreeze(dt: number): void {
    this.hitFreezeTimer += dt
    this.blinkTimer += dt

    // Blink every 80ms
    if (this.blinkTimer >= 80) {
      this.blinkTimer = 0
      this.player.visible = !this.player.visible
    }

    if (this.hitFreezeTimer >= this.HIT_FREEZE_DURATION) {
      this.player.visible = true
      this.hitFreezeTimer = 0

      if (this.hits >= 3) {
        // Start hatching animation
        this.state = 'HATCHING'
        playHatch()
        this.eggDisplay.startHatching(() => {
          // After animation: new session
          const totalSec = Math.floor(this.sessionMs / 1000)
          this.roundEndMessage = `🦕 Neuer Dino! Du hast ${totalSec}s geschafft!`
          this.state = 'ROUND_END'
          this.roundEndTimer = 0
        })
      } else {
        // Resume playing after brief hit
        this.state = 'PLAYING'
        this.obstacles.reset()
        this.speed = BASE_SPEED
        this.player.resetPosition()
      }
    }
  }

  private roundEndMessage = ''

  private updateRoundEnd(dt: number): void {
    this.roundEndTimer += dt
    if (this.roundEndTimer >= this.ROUND_END_DURATION) {
      this.startNewSession()
    }
  }

  private updateHatching(dt: number): void {
    this.eggDisplay.update(dt)
  }

  private checkCollisions(): void {
    const playerLeft = this.player.x + this.player.bodyW * 0.15
    const playerRight = this.player.x + this.player.bodyW * 0.85

    // ── Tunnels ──────────────────────────────────────────────────────────────
    // Rule: player must be ducking the entire time they're inside the tunnel.
    // No hitbox math needed – just check X overlap with the tunnel zone.
    for (const tunnel of this.obstacles.tunnels) {
      const tunnelLeft = tunnel.x
      const tunnelRight = tunnel.x + tunnel.w

      const inTunnel = playerRight > tunnelLeft && playerLeft < tunnelRight
      if (inTunnel && this.player.state !== 'ducking') {
        this.onHit()
        return
      }
    }

    // ── T-Rexes ──────────────────────────────────────────────────────────────
    // Safe when jumping high enough above the rex.
    for (const rex of this.obstacles.rexes) {
      const rHit = rex.getHitbox()

      if (this.player.state === 'jumping') {
        const playerBottom = this.player.y + this.player.bodyH
        const rexTop = GROUND_Y - rex.h * 0.75
        if (playerBottom < rexTop) continue // clearly airborne above rex
      }

      const pHit = this.player.getHitbox()
      if (this.overlaps(pHit, rHit)) {
        this.onHit()
        return
      }
    }
  }

  private overlaps(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ): boolean {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    )
  }

  private onHit(): void {
    this.hits++
    playHit()
    this.state = 'HIT_FREEZE'
    this.hitFreezeTimer = 0
    this.blinkTimer = 0
  }

  draw(): void {
    const { ctx } = this

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)

    // World (background)
    this.world.draw(ctx)

    // Obstacles
    this.obstacles.draw(ctx)

    // Player
    this.player.draw(ctx)

    // UI
    this.drawUI(ctx)

    // State overlays
    if (this.state === 'READY') {
      this.drawReadyScreen(ctx)
    } else if (this.state === 'PAUSED') {
      this.drawPauseScreen(ctx)
    } else if (this.state === 'ROUND_END') {
      this.drawRoundEnd(ctx)
    }
  }

  private drawUI(ctx: CanvasRenderingContext2D): void {
    // Egg display top-left
    const crackLevel = Math.min(this.hits, 3)
    this.eggDisplay.draw(ctx, crackLevel, this.player.color)

    // Score top-right
    const seconds = Math.floor(this.sessionMs / 1000)
    ctx.save()
    ctx.fillStyle = '#1a1a2e'
    ctx.font = 'bold 16px monospace'
    ctx.textAlign = 'right'
    const scoreText = `${seconds}s`
    ctx.fillText(scoreText, CANVAS_W - 10, 28)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(scoreText, CANVAS_W - 11, 27)
    ctx.restore()

    // Life indicators (eggs) next to main egg
    ctx.save()
    for (let i = 0; i < 3; i++) {
      const filled = i < (3 - this.hits)
      const ex = 60 + i * 18
      const ey = 20
      // Small egg icon
      ctx.beginPath()
      ctx.ellipse(ex, ey, 6, 8, 0, 0, Math.PI * 2)
      ctx.fillStyle = filled ? '#f5e6a0' : '#555'
      ctx.fill()
      ctx.strokeStyle = filled ? '#c8b87a' : '#333'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawReadyScreen(ctx: CanvasRenderingContext2D): void {
    ctx.save()

    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(26, 26, 46, 0.7)'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // Title
    ctx.fillStyle = '#f5e6a0'
    ctx.font = 'bold 42px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('🦕 DINOBABY', CANVAS_W / 2, CANVAS_H / 2 - 42)

    ctx.fillStyle = '#ffffff'
    ctx.font = '20px monospace'
    if (this.isTouchDevice) {
      ctx.fillText('Tippe ▲ zum Starten', CANVAS_W / 2, CANVAS_H / 2 + 2)
    } else {
      ctx.fillText('↑ oder LEERTASTE zum Starten', CANVAS_W / 2, CANVAS_H / 2 + 2)
    }

    ctx.fillStyle = '#aabbff'
    ctx.font = '14px monospace'
    if (this.isTouchDevice) {
      ctx.fillText('▲ Springen   |   ▼ Ducken (halten)   |   ⏸ Pause', CANVAS_W / 2, CANVAS_H / 2 + 30)
    } else {
      ctx.fillText('↑ Springen   |   ↓ Ducken   |   LEERTASTE Pause', CANVAS_W / 2, CANVAS_H / 2 + 30)
    }

    ctx.fillStyle = '#88ccff'
    ctx.font = '13px monospace'
    ctx.fillText('Halte ↓ gedrückt im Tunnel  ·  Springe über T-Rexe!', CANVAS_W / 2, CANVAS_H / 2 + 56)

    ctx.restore()
  }

  private drawPauseScreen(ctx: CanvasRenderingContext2D): void {
    ctx.save()

    ctx.fillStyle = 'rgba(26, 26, 46, 0.75)'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // Pulsing pause icon (two bars)
    const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 300)
    ctx.fillStyle = `rgba(245, 230, 160, ${pulse})`
    ctx.fillRect(CANVAS_W / 2 - 20, CANVAS_H / 2 - 52, 14, 40)
    ctx.fillRect(CANVAS_W / 2 + 6, CANVAS_H / 2 - 52, 14, 40)

    ctx.fillStyle = '#f5e6a0'
    ctx.font = 'bold 28px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('PAUSE', CANVAS_W / 2, CANVAS_H / 2 + 12)

    ctx.fillStyle = '#aabbff'
    ctx.font = '16px monospace'
    if (this.isTouchDevice) {
      ctx.fillText('⏸ oder ▲ zum Weiterspielen', CANVAS_W / 2, CANVAS_H / 2 + 42)
    } else {
      ctx.fillText('LEERTASTE zum Weiterspielen', CANVAS_W / 2, CANVAS_H / 2 + 42)
    }

    ctx.restore()
  }

  private drawRoundEnd(ctx: CanvasRenderingContext2D): void {
    ctx.save()

    ctx.fillStyle = 'rgba(26, 26, 46, 0.8)'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    ctx.fillStyle = '#f5e6a0'
    ctx.font = 'bold 24px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(this.roundEndMessage, CANVAS_W / 2, CANVAS_H / 2)

    // Progress bar for auto-restart
    const progress = this.roundEndTimer / this.ROUND_END_DURATION
    ctx.fillStyle = '#334466'
    ctx.fillRect(CANVAS_W / 2 - 100, CANVAS_H / 2 + 25, 200, 8)
    ctx.fillStyle = '#88ccff'
    ctx.fillRect(CANVAS_W / 2 - 100, CANVAS_H / 2 + 25, 200 * progress, 8)

    ctx.restore()
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas
  }
}

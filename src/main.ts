// Entry point – canvas setup, resize handler, game loop

import { Game } from './game'

const CANVAS_W = 800
const CANVAS_H = 320

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement
canvas.width = CANVAS_W
canvas.height = CANVAS_H
canvas.style.imageRendering = 'pixelated'

// Letter-boxing: scale canvas to fit window while keeping aspect ratio
function resize(): void {
  const scaleX = window.innerWidth / CANVAS_W
  const scaleY = window.innerHeight / CANVAS_H
  const scale = Math.min(scaleX, scaleY)

  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`
}

window.addEventListener('resize', resize)
resize()

// Game instance
const game = new Game(canvas)

// Game loop using requestAnimationFrame
let lastTime = 0

function loop(timestamp: number): void {
  const dt = lastTime === 0 ? 16 : Math.min(timestamp - lastTime, 50) // cap at 50ms
  lastTime = timestamp

  game.update(dt)
  game.draw()

  requestAnimationFrame(loop)
}

requestAnimationFrame(loop)

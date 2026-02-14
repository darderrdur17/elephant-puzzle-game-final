import { PuzzlePiece, CreativityStage, Difficulty, DIFFICULTY_CONFIG, Quote } from './puzzle-types'

export class PuzzleGenerator {
  private difficulty: Difficulty
  private canvasWidth: number
  private canvasHeight: number

  constructor(difficulty: Difficulty, canvasWidth: number, canvasHeight: number) {
    this.difficulty = difficulty
    this.canvasWidth = canvasWidth
    this.canvasHeight = canvasHeight
  }

  generateStagePieces(): PuzzlePiece[] {
    const stages = Object.values(CreativityStage)
    const pieces: PuzzlePiece[] = []
    const gridSize = 2 // Always 2x2 for 4 stage pieces

    const pieceWidth = this.canvasWidth / gridSize
    const pieceHeight = this.canvasHeight / gridSize

    stages.forEach((stage, index) => {
      const gridX = index % gridSize
      const gridY = Math.floor(index / gridSize)

      pieces.push({
        id: `stage-${stage}`,
        type: 'stage',
        stage,
        content: stage,
        position: this.getRandomStartPosition(),
        correctPosition: {
          x: gridX * pieceWidth,
          y: gridY * pieceHeight,
        },
        isPlaced: false,
        gridX,
        gridY,
      })
    })

    return pieces
  }

  generateQuotePieces(quotes: Quote[]): PuzzlePiece[] {
    const config = DIFFICULTY_CONFIG[this.difficulty]
    const gridSize = config.quoteGridSize
    const pieces: PuzzlePiece[] = []

    const pieceWidth = this.canvasWidth / gridSize
    const pieceHeight = this.canvasHeight / gridSize

    // Distribute quotes across grid
    const totalPieces = gridSize * gridSize
    const quotesToUse = quotes.slice(0, Math.min(quotes.length, totalPieces))

    for (let i = 0; i < totalPieces; i++) {
      const gridX = i % gridSize
      const gridY = Math.floor(i / gridSize)
      const quote = quotesToUse[i % quotesToUse.length]

      pieces.push({
        id: `quote-${i}`,
        type: 'quote',
        stage: quote.stage,
        content: quote.text,
        author: quote.author,
        position: this.getRandomStartPosition(),
        correctPosition: {
          x: gridX * pieceWidth,
          y: gridY * pieceHeight,
        },
        isPlaced: false,
        gridX,
        gridY,
      })
    }

    return pieces
  }

  private getRandomStartPosition(): { x: number; y: number } {
    return {
      x: Math.random() * (this.canvasWidth * 0.3),
      y: Math.random() * (this.canvasHeight * 0.3),
    }
  }

  static checkPiecePlacement(
    piece: PuzzlePiece,
    currentPosition: { x: number; y: number },
    threshold: number = 40
  ): boolean {
    const dx = Math.abs(currentPosition.x - piece.correctPosition.x)
    const dy = Math.abs(currentPosition.y - piece.correctPosition.y)
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance < threshold
  }

  static snapPieceToGrid(
    piece: PuzzlePiece,
    currentPosition: { x: number; y: number }
  ): { x: number; y: number } {
    if (this.checkPiecePlacement(piece, currentPosition)) {
      return piece.correctPosition
    }
    return currentPosition
  }
}

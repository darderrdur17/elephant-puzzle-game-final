'use client'

import { PuzzlePiece, STAGE_INFO } from '@/lib/puzzle-types'
import Image from 'next/image'

interface PuzzleBoardProps {
  pieces: PuzzlePiece[]
}

export default function PuzzleBoard({ pieces }: PuzzleBoardProps) {
  // Group pieces by grid position to show target slots
  const gridSlots = pieces.reduce((acc, piece) => {
    const key = `${piece.gridX}-${piece.gridY}`
    if (!acc[key]) {
      acc[key] = piece
    }
    return acc
  }, {} as Record<string, PuzzlePiece>)

  return (
    <div className="absolute inset-0">
      {/* Elephant base image as background */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full h-full max-w-[600px] max-h-[600px]">
          <Image
            src="/images/elephant-base.png"
            alt="Elephant puzzle base"
            fill
            className="object-contain opacity-30"
            priority
          />
        </div>
      </div>

      {/* Grid slots to show where pieces go */}
      <div className="absolute inset-0 p-4">
        {Object.values(gridSlots).map((piece) => {
          const stageInfo = STAGE_INFO[piece.stage]
          const isStage = piece.type === 'stage'
          
          return (
            <div
              key={`slot-${piece.gridX}-${piece.gridY}`}
              className="absolute border-2 border-dashed border-gray-300 rounded-xl transition-all"
              style={{
                left: `${piece.correctPosition.x}px`,
                top: `${piece.correctPosition.y}px`,
                width: isStage ? '140px' : '120px',
                height: isStage ? '140px' : '120px',
                borderColor: piece.isPlaced ? stageInfo.color : '#d1d5db',
                backgroundColor: piece.isPlaced 
                  ? `${stageInfo.color}20` 
                  : 'rgba(255, 255, 255, 0.3)',
              }}
            >
              {!piece.isPlaced && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs">
                  {isStage ? stageInfo.emoji : '💬'}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { PuzzlePiece, STAGE_INFO } from '@/lib/puzzle-types'

interface PuzzlePieceProps {
  piece: PuzzlePiece
  onDragStart: (id: string) => void
  onDragEnd: (id: string, position: { x: number; y: number }) => void
  isDragging: boolean
}

export default function PuzzlePieceComponent({
  piece,
  onDragStart,
  onDragEnd,
  isDragging,
}: PuzzlePieceProps) {
  const [position, setPosition] = useState(piece.position)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setPosition(piece.position)
  }, [piece.position])

  const handlePointerDown = (e: React.PointerEvent) => {
    if (piece.isPlaced) return

    e.preventDefault()
    const rect = elementRef.current?.getBoundingClientRect()
    if (!rect) return

    const offsetX = e.clientX - rect.left
    const offsetY = e.clientY - rect.top
    setOffset({ x: offsetX, y: offsetY })
    
    onDragStart(piece.id)
    elementRef.current?.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || piece.isPlaced) return

    const parent = elementRef.current?.parentElement
    if (!parent) return

    const parentRect = parent.getBoundingClientRect()
    const x = e.clientX - parentRect.left - offset.x
    const y = e.clientY - parentRect.top - offset.y

    setPosition({ x, y })
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return

    elementRef.current?.releasePointerCapture(e.pointerId)
    onDragEnd(piece.id, position)
  }

  const stageInfo = STAGE_INFO[piece.stage]
  const isStage = piece.type === 'stage'

  // For stage pieces, show the stage name with birds
  // For quote pieces, show the quote text
  return (
    <div
      ref={elementRef}
      className={`
        absolute 
        puzzle-piece 
        ${piece.isPlaced ? 'snapped' : ''}
        ${isDragging ? 'z-50 scale-105' : 'z-10'}
        transition-transform
        ${piece.isPlaced ? 'opacity-100' : 'opacity-95'}
      `}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: isStage ? '180px' : '140px',
        height: isStage ? '100px' : '120px',
        touchAction: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div
        className={`
          w-full h-full 
          rounded-xl 
          shadow-lg 
          border-2 
          ${piece.isPlaced ? 'border-white shadow-2xl' : 'border-white hover:border-gray-200'}
          overflow-hidden
          flex flex-col
          items-center
          justify-center
          p-3
          text-center
          relative
          ${piece.isPlaced ? '' : 'hover:shadow-xl cursor-grab active:cursor-grabbing'}
        `}
        style={{
          backgroundColor: isStage ? 'transparent' : 'rgba(255, 255, 255, 0.95)',
        }}
      >
        {isStage ? (
          // Stage piece with bird design
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl opacity-20">🕊️</span>
            </div>
            <div 
              className="relative z-10 font-bold text-lg px-3 py-2 rounded-lg"
              style={{ 
                backgroundColor: `${stageInfo.color}`,
                color: 'white',
                textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
              }}
            >
              {piece.content}
            </div>
          </div>
        ) : (
          // Quote piece with text
          <div className="text-gray-800 text-xs leading-tight font-medium">
            <div className="mb-1 italic line-clamp-4">
              &quot;{piece.content}&quot;
            </div>
            {piece.author && (
              <div className="text-[10px] font-semibold text-gray-600 mt-1">
                — {piece.author}
              </div>
            )}
          </div>
        )}

        {/* Puzzle piece edge styling */}
        <div 
          className={`absolute inset-0 pointer-events-none border-2 rounded-xl ${
            piece.isPlaced ? 'border-green-400' : 'border-gray-300'
          }`}
          style={{
            boxShadow: piece.isPlaced ? '0 0 15px rgba(34, 197, 94, 0.5)' : 'none',
          }}
        />
      </div>
    </div>
  )
}

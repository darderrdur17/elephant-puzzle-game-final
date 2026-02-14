'use client'

interface GameHUDProps {
  timeElapsed: number
  score: number
  stageComplete: boolean
  totalPieces: number
  placedPieces: number
}

export default function GameHUD({
  timeElapsed,
  score,
  stageComplete,
  totalPieces,
  placedPieces,
}: GameHUDProps) {
  const minutes = Math.floor(timeElapsed / 60)
  const seconds = timeElapsed % 60
  const progress = totalPieces > 0 ? (placedPieces / totalPieces) * 100 : 0

  return (
    <div className="bg-white border-b-4 border-primary-200 shadow-md p-3 mb-4 rounded-t-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Timer */}
        <div className="flex items-center space-x-2">
          <span className="text-2xl">⏱️</span>
          <div>
            <div className="text-xs text-gray-600 font-medium">Time</div>
            <div className="text-lg font-bold text-gray-900">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="flex-1 min-w-[150px] max-w-[300px]">
          <div className="text-xs text-gray-600 font-medium mb-1">
            Progress: {placedPieces}/{totalPieces}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-primary-600 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Score */}
        <div className="flex items-center space-x-2">
          <span className="text-2xl">⭐</span>
          <div>
            <div className="text-xs text-gray-600 font-medium">Score</div>
            <div className="text-lg font-bold text-gray-900">{score}</div>
          </div>
        </div>

        {/* Stage indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{stageComplete ? '💬' : '🔤'}</span>
          <div>
            <div className="text-xs text-gray-600 font-medium">Phase</div>
            <div className="text-sm font-bold text-gray-900">
              {stageComplete ? 'Quotes' : 'Stages'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

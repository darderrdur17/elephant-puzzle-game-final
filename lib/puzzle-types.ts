export enum CreativityStage {
  PREPARATION = 'PREPARATION',
  INCUBATION = 'INCUBATION',
  ILLUMINATION = 'ILLUMINATION',
  VERIFICATION = 'VERIFICATION',
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export interface PuzzlePiece {
  id: string
  type: 'stage' | 'quote'
  stage: CreativityStage
  content: string
  author?: string
  position: { x: number; y: number }
  correctPosition: { x: number; y: number }
  isPlaced: boolean
  gridX: number
  gridY: number
}

export interface GameState {
  userId: string
  sessionId: string
  placedPieces: string[]
  stageComplete: boolean
  quoteComplete: boolean
  timeElapsed: number
  score: number
}

export interface Quote {
  id: string
  text: string
  author?: string
  stage: CreativityStage
  isFamous: boolean
}

export const DIFFICULTY_CONFIG = {
  EASY: {
    stageGridSize: 2, // 2x2 = 4 pieces (one per stage)
    quoteGridSize: 3, // 3x3 = 9 pieces
    pieceSize: 120,
  },
  MEDIUM: {
    stageGridSize: 2,
    quoteGridSize: 4, // 4x4 = 16 pieces
    pieceSize: 100,
  },
  HARD: {
    stageGridSize: 2,
    quoteGridSize: 5, // 5x5 = 25 pieces
    pieceSize: 80,
  },
}

export const STAGE_INFO = {
  [CreativityStage.PREPARATION]: {
    emoji: '🔍',
    color: '#3b82f6', // blue
    description: 'Gathering knowledge and resources',
  },
  [CreativityStage.INCUBATION]: {
    emoji: '💭',
    color: '#8b5cf6', // purple
    description: 'Subconscious processing and reflection',
  },
  [CreativityStage.ILLUMINATION]: {
    emoji: '💡',
    color: '#eab308', // yellow
    description: 'The "Aha!" moment of insight',
  },
  [CreativityStage.VERIFICATION]: {
    emoji: '✅',
    color: '#22c55e', // green
    description: 'Testing and refining the idea',
  },
}

// Famous quotes for each stage (used when no custom quotes in DB). Large pool for random selection each game.
export const FAMOUS_QUOTES: Record<CreativityStage, Quote[]> = {
  [CreativityStage.PREPARATION]: [
    { id: 'prep-1', text: 'Creativity is intelligence having fun.', author: 'Albert Einstein', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-2', text: 'The best way to have a good idea is to have lots of ideas.', author: 'Linus Pauling', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-3', text: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-4', text: 'I am always doing that which I cannot do, in order that I may learn how to do it.', author: 'Pablo Picasso', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-5', text: 'Learning is not attained by chance; it must be sought with ardor.', author: 'Abigail Adams', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-6', text: 'The more that you read, the more things you will know.', author: 'Dr. Seuss', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-7', text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-8', text: 'The capacity to learn is a gift; the ability to learn is a skill.', author: 'Brian Herbert', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-9', text: 'Research is creating new knowledge.', author: 'Neil Armstrong', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-10', text: 'Curiosity is the wick in the candle of learning.', author: 'William Arthur Ward', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-11', text: 'Knowledge is power. Information is liberating.', author: 'Kofi Annan', stage: CreativityStage.PREPARATION, isFamous: true },
    { id: 'prep-12', text: 'Learn from yesterday, live for today, hope for tomorrow.', author: 'Albert Einstein', stage: CreativityStage.PREPARATION, isFamous: true },
  ],
  [CreativityStage.INCUBATION]: [
    { id: 'incub-1', text: 'Sleep is the best meditation.', author: 'Dalai Lama', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-2', text: 'Sometimes the most important thing in a whole day is the rest we take between two deep breaths.', author: 'Etty Hillesum', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-3', text: 'Solitude is where I place my chaos to rest and awaken my inner joy.', author: 'Terri Guillemets', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-4', text: 'Take time to make your soul happy.', author: 'Unknown', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-5', text: 'Rest when you are weary. Refresh and renew yourself.', author: 'Ralph Marston', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-6', text: 'Almost everything will work again if you unplug it for a few minutes.', author: 'Anne Lamott', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-7', text: 'Walking is the best possible exercise.', author: 'Thomas Jefferson', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-8', text: 'In the midst of movement and chaos, keep stillness inside of you.', author: 'Deepak Chopra', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-9', text: 'The mind that opens to a new idea never returns to its original size.', author: 'Albert Einstein', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-10', text: 'Nothing can be loved or hated unless it is first understood.', author: 'Leonardo da Vinci', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-11', text: 'We need to give ourselves permission to slow down.', author: 'Brene Brown', stage: CreativityStage.INCUBATION, isFamous: true },
    { id: 'incub-12', text: 'Your subconscious mind works while you sleep.', author: 'Joseph Murphy', stage: CreativityStage.INCUBATION, isFamous: true },
  ],
  [CreativityStage.ILLUMINATION]: [
    { id: 'illum-1', text: 'The eureka moment is a sudden realization that comes after much preparation.', author: 'Unknown', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-2', text: 'Every artist was first an amateur.', author: 'Ralph Waldo Emerson', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-3', text: 'Ideas are like rabbits. You get a couple and learn how to handle them, and pretty soon you have a dozen.', author: 'John Steinbeck', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-4', text: 'The moment one definitely commits oneself, then providence moves too.', author: 'W.H. Murray', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-5', text: 'Inspiration exists, but it has to find you working.', author: 'Pablo Picasso', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-6', text: 'A light bulb moment is the result of a lot of hard work in the dark.', author: 'Unknown', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-7', text: 'Discovery consists of seeing what everybody has seen and thinking what nobody has thought.', author: 'Albert Szent-Gyorgyi', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-8', text: 'The idea is to die young as late as possible.', author: 'Ashley Montagu', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-9', text: 'Innovation distinguishes between a leader and a follower.', author: 'Steve Jobs', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-10', text: 'What we need is more people who specialize in the impossible.', author: 'Theodore Roethke', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-11', text: 'The greatest ideas are the simplest.', author: 'William Golding', stage: CreativityStage.ILLUMINATION, isFamous: true },
    { id: 'illum-12', text: 'A hunch is creativity trying to tell you something.', author: 'Frank Capra', stage: CreativityStage.ILLUMINATION, isFamous: true },
  ],
  [CreativityStage.VERIFICATION]: [
    { id: 'verif-1', text: 'Creativity is allowing yourself to make mistakes. Art is knowing which ones to keep.', author: 'Scott Adams', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-2', text: 'Innovation is saying no to 1,000 things.', author: 'Steve Jobs', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-3', text: 'Fail fast, fail forward.', author: 'Unknown', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-4', text: 'Quality is not an act, it is a habit.', author: 'Aristotle', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-5', text: 'Done is better than perfect.', author: 'Sheryl Sandberg', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-6', text: 'Test fast, fail fast, adjust fast.', author: 'Tom Peters', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-7', text: 'Excellence is not a destination; it is a continuous journey.', author: 'Brian Tracy', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-8', text: 'Measure twice, cut once.', author: 'Proverb', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-9', text: 'Feedback is the breakfast of champions.', author: 'Ken Blanchard', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-10', text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-11', text: 'Perfect is the enemy of good.', author: 'Voltaire', stage: CreativityStage.VERIFICATION, isFamous: true },
    { id: 'verif-12', text: 'Small improvements daily lead to stunning results.', author: 'Robin Sharma', stage: CreativityStage.VERIFICATION, isFamous: true },
  ],
}

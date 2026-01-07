export interface Player {
  id: string;
  name: string;
  order: number;
}

export interface Question {
  id: string;
  text: string;
  category?: string;
}

export interface GameRound {
  roundNumber: number;
  currentPlayerIndex: number;
  currentQuestion: Question;
  usedQuestionIds: string[];
}

export interface GameState {
  players: Player[];
  questions: Question[];
  rounds: GameRound[];
  currentRound: number;
  isGameActive: boolean;
  gameFinished: boolean;
}

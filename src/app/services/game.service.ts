import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Player, Question, GameState, GameRound } from '../models/game.models';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private gameState = new BehaviorSubject<GameState | null>(null);
  gameState$ = this.gameState.asObservable();

  private allQuestions: Question[] = [];

  constructor(private http: HttpClient) {
    this.loadQuestions();
  }

  private loadQuestions(): void {
    this.http.get<{ questions: Question[] }>('assets/questions.json').subscribe(
      (data) => {
        this.allQuestions = data.questions;
      },
      (error) => {
        console.error('Error loading questions:', error);
      }
    );
  }

  initializeGame(playerNames: string[]): void {
    const players: Player[] = playerNames.map((name, index) => ({
      id: `player_${index}`,
      name: name,
      order: index
    }));

    const initialState: GameState = {
      players: players,
      questions: [...this.allQuestions],
      rounds: [],
      currentRound: 1,
      isGameActive: true,
      gameFinished: false
    };

    this.gameState.next(initialState);
    this.startRound();
  }

  private startRound(): void {
    const state = this.gameState.value;
    if (!state || state.gameFinished) return;

    const usedQuestionIds = state.rounds.map(r => r.currentQuestion.id);
    const availableQuestions = state.questions.filter(q => !usedQuestionIds.includes(q.id));

    if (availableQuestions.length === 0) {
      this.finishGame();
      return;
    }

    const playerIndex = (state.currentRound - 1) % state.players.length;
    const randomQuestion = this.getRandomQuestion(availableQuestions);

    const newRound: GameRound = {
      roundNumber: state.currentRound,
      currentPlayerIndex: playerIndex,
      currentQuestion: randomQuestion,
      usedQuestionIds: [randomQuestion.id]
    };

    state.rounds.push(newRound);
    this.gameState.next(state);
  }

  private getRandomQuestion(questions: Question[]): Question {
    return questions[Math.floor(Math.random() * questions.length)];
  }

  nextQuestion(): void {
    const state = this.gameState.value;
    if (!state) return;

    state.currentRound++;
    this.gameState.next(state);
    this.startRound();
  }

  private finishGame(): void {
    const state = this.gameState.value;
    if (state) {
      state.gameFinished = true;
      state.isGameActive = false;
      this.gameState.next(state);
    }
  }

  resetGame(): void {
    this.gameState.next(null);
  }

  getCurrentQuestion(): Question | null {
    const state = this.gameState.value;
    if (!state || state.rounds.length === 0) return null;
    return state.rounds[state.rounds.length - 1].currentQuestion;
  }

  getCurrentPlayer(): Player | null {
    const state = this.gameState.value;
    if (!state || state.rounds.length === 0) return null;
    const lastRound = state.rounds[state.rounds.length - 1];
    return state.players[lastRound.currentPlayerIndex] || null;
  }

  getGameStats(): { totalRounds: number; questionsRemaining: number } {
    const state = this.gameState.value;
    if (!state) return { totalRounds: 0, questionsRemaining: 0 };

    const usedCount = state.rounds.length;
    return {
      totalRounds: state.currentRound - 1,
      questionsRemaining: state.questions.length - usedCount
    };
  }

  addNewQuestions(newQuestions: Question[]): void {
    const state = this.gameState.value;
    if (state) {
      state.questions.push(...newQuestions);
      this.allQuestions.push(...newQuestions);
      this.gameState.next(state);
    }
  }

  updatePlayerName(playerId: string, newName: string): void {
    const state = this.gameState.value;
    if (state) {
      const player = state.players.find(p => p.id === playerId);
      if (player) {
        player.name = newName;
        this.gameState.next(state);
      }
    }
  }

  removePlayer(playerId: string): void {
    const state = this.gameState.value;
    if (state && state.players.length > 1) {
      const playerIndex = state.players.findIndex(p => p.id === playerId);
      if (playerIndex !== -1) {
        state.players.splice(playerIndex, 1);
        state.players.forEach((player, index) => {
          player.order = index;
        });
        this.gameState.next(state);
      }
    }
  }

  addPlayer(name: string): void {
    const state = this.gameState.value;
    if (state) {
      const newPlayer: Player = {
        id: `player_${Date.now()}`,
        name: name,
        order: state.players.length
      };
      state.players.push(newPlayer);
      this.gameState.next(state);
    }
  }
}

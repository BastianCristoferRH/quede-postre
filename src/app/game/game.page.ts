import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonBadge,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { playSkipForward, home } from 'ionicons/icons';
import { GameService } from '../services/game.service';
import { GameState, Player, Question } from '../models/game.models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

addIcons({ playSkipForward, home });

@Component({
  selector: 'app-game',
  templateUrl: './game.page.html',
  styleUrls: ['./game.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonIcon,
    IonBadge,
  ],
})
export class GamePage implements OnInit, OnDestroy {
  gameState: GameState | null = null;
  currentPlayer: Player | null = null;
  currentQuestion: Question | null = null;
  showQuestion: boolean = false;
  statsText: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private gameService: GameService,
    private router: Router,
    private alertController: AlertController
  ) {}

  ngOnInit(): void {
    this.gameService.gameState$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => {
        this.gameState = state;
        if (state && state.isGameActive) {
          this.currentPlayer = this.gameService.getCurrentPlayer();
          this.currentQuestion = this.gameService.getCurrentQuestion();
          this.updateStats();

          if (this.currentQuestion && !this.showQuestion) {
            this.showQuestion = true;
          }
        }

        if (state && state.gameFinished) {
          this.showGameFinished();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  updateStats(): void {
    const stats = this.gameService.getGameStats();
    this.statsText = `Ronda ${stats.totalRounds + 1} • ${stats.questionsRemaining} preguntas restantes`;
  }

  nextQuestion(): void {
    this.showQuestion = false;
    setTimeout(() => {
      this.gameService.nextQuestion();
    }, 300);
  }

  formatQuestion(question: Question): string {
    if (this.currentPlayer) {
      return question.text.replace('{nombre}', this.currentPlayer.name);
    }
    return question.text;
  }

  async exitGame(): Promise<void> {
    const alert = await this.alertController.create({
      header: '¿Abandonar juego?',
      message: 'Se perderá el progreso actual',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Salir',
          role: 'destructive',
          handler: () => {
            this.gameService.resetGame();
            this.router.navigate(['/home']);
          },
        },
      ],
    });

    await alert.present();
  }

  private async showGameFinished(): Promise<void> {
    const alert = await this.alertController.create({
      header: '¡Juego Terminado!',
      message: `Se acabaron las ${this.gameState?.questions.length} preguntas. ¡Que se haya divertido! 🎉`,
      buttons: [
        {
          text: 'Volver al inicio',
          handler: () => {
            this.gameService.resetGame();
            this.router.navigate(['/home']);
          },
        },
      ],
    });

    await alert.present();
  }

  getPlayerColor(index: number): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    return colors[index % colors.length];
  }

  getOtherPlayers(): Player[] {
    if (!this.gameState || !this.currentPlayer) return [];
    return this.gameState.players.filter(p => p.id !== this.currentPlayer!.id);
  }
}

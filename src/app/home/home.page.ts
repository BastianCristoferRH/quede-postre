import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonInput,
  IonIcon,
  IonSpinner,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { wine, people, chevronForward, chevronBack } from 'ionicons/icons';
import { GameService } from '../services/game.service';

addIcons({ wine, people, chevronForward, chevronBack });

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonInput,
    IonIcon,
    IonSpinner,
  ],
})
export class HomePage {
  // Fase 1: Seleccionar cantidad de jugadores
  playerCount: number = 2;
  currentPhase: 'count' | 'names' = 'count';
  
  // Fase 2: Ingresar nombres uno por uno
  playerNames: string[] = [];
  currentPlayerIndex: number = 0;
  currentPlayerName: string = '';
  isLoading: boolean = false;

  constructor(private gameService: GameService, private router: Router) {}

  // FASE 1: Cantidad de jugadores
  startNameInput(): void {
    this.playerNames = Array(this.playerCount).fill('');
    this.currentPlayerIndex = 0;
    this.currentPlayerName = '';
    this.currentPhase = 'names';
  }

  // FASE 2: Entrada de nombres secuencial
  addCurrentName(): void {
    if (!this.currentPlayerName.trim()) {
      alert('Por favor ingresa un nombre');
      return;
    }

    this.playerNames[this.currentPlayerIndex] = this.currentPlayerName.trim();
    
    if (this.currentPlayerIndex < this.playerCount - 1) {
      // Siguiente jugador
      this.currentPlayerIndex++;
      this.currentPlayerName = '';
    } else {
      // Todos los nombres ingresados - iniciar juego
      this.startGame();
    }
  }

  goBack(): void {
    if (this.currentPlayerIndex > 0) {
      this.currentPlayerIndex--;
      this.currentPlayerName = this.playerNames[this.currentPlayerIndex];
    } else {
      // Volver a seleccionar cantidad
      this.currentPhase = 'count';
    }
  }

  backToCount(): void {
    this.currentPhase = 'count';
    this.currentPlayerName = '';
  }

  startGame(): void {
    this.isLoading = true;
    this.gameService.initializeGame(this.playerNames);
    setTimeout(() => {
      this.router.navigate(['/game']);
    }, 500);
  }

  getProgressPercent(): number {
    return ((this.currentPlayerIndex + 1) / this.playerCount) * 100;
  }
}

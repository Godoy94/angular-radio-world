import { Component, input, output } from '@angular/core';
import { PlayerStatus, RadioStation } from '../../models/radio.models';

@Component({
  selector: 'app-player-bar',
  standalone: true,
  template: `
    <aside class="player-bar" aria-label="Reprodutor de rádio ao vivo">
      <div class="player-bar__inner">
        <div class="player-bar__station">
          <span
            class="live-dot"
            [class.live-dot--active]="status() === 'playing'"
            [class.live-dot--loading]="status() === 'loading'"
            [class.live-dot--error]="status() === 'error'"
            aria-hidden="true"
          ></span>
          <div class="player-bar__info">
            <strong class="player-bar__name">{{ station().name }}</strong>
            <span class="player-bar__status" aria-live="polite">
              {{ statusLabel() }} • {{ station().country }}
              @if (station().bitrate > 0) {
                <span>• {{ station().codec }} {{ station().bitrate }} kbps</span>
              }
            </span>
          </div>
        </div>

        <div class="player-bar__controls">
          <button
            type="button"
            class="ctrl-btn ctrl-btn--primary"
            [attr.aria-label]="status() === 'playing' ? 'Pausar rádio' : 'Reproduzir rádio'"
            (click)="togglePlay.emit()"
          >
            {{ status() === 'playing' ? '⏸ Pausar' : '▶ Ouvir' }}
          </button>

          <button
            type="button"
            class="ctrl-btn"
            [attr.aria-label]="isMuted() ? 'Ativar som' : 'Silenciar som'"
            [attr.aria-pressed]="isMuted()"
            (click)="toggleMute.emit()"
          >
            {{ isMuted() ? '🔇' : '🔊' }}
          </button>

          <label class="volume-control">
            <span class="sr-only">Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              [value]="isMuted() ? 0 : volume()"
              aria-label="Controle de volume"
              (input)="onVolumeInput($event)"
            />
          </label>

          <button
            type="button"
            class="ctrl-btn"
            [class.ctrl-btn--fav]="isFavorite()"
            [attr.aria-label]="isFavorite() ? 'Remover estação atual dos favoritos' : 'Salvar estação atual nos favoritos'"
            [attr.aria-pressed]="isFavorite()"
            (click)="toggleFavorite.emit(station())"
          >
            {{ isFavorite() ? '★' : '☆' }}
          </button>

          <button
            type="button"
            class="ctrl-btn"
            aria-label="Fechar reprodutor"
            (click)="closePlayer.emit()"
          >
            ✕
          </button>
        </div>
      </div>

      @if (errorMessage()) {
        <p class="player-bar__error" role="alert">{{ errorMessage() }}</p>
      }
    </aside>
  `,
  styles: `
    .player-bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 40;
      background: rgba(15, 23, 42, 0.96);
      backdrop-filter: blur(12px);
      border-top: 1px solid rgba(245, 158, 11, 0.4);
      padding: 0.85rem 1.25rem;
      box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.45);
    }

    .player-bar__inner {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.9rem;
    }

    .player-bar__station {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
      flex: 1 1 260px;
    }

    .live-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: var(--text-muted);
      flex-shrink: 0;
    }

    .live-dot--active {
      background: var(--success);
      box-shadow: 0 0 10px var(--success);
    }

    .live-dot--loading {
      background: var(--accent);
      box-shadow: 0 0 10px var(--accent);
    }

    .live-dot--error {
      background: var(--danger);
    }

    .player-bar__info {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .player-bar__name {
      font-size: 0.98rem;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .player-bar__status {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .player-bar__controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .ctrl-btn {
      border: 1px solid var(--border);
      background: var(--surface-elevated);
      color: var(--text);
      border-radius: 9px;
      padding: 0.45rem 0.75rem;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .ctrl-btn:hover {
      border-color: var(--accent);
    }

    .ctrl-btn--primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #0b1120;
    }

    .ctrl-btn--fav {
      color: var(--accent);
      border-color: var(--accent);
    }

    .volume-control {
      display: flex;
      align-items: center;
    }

    .volume-control input[type='range'] {
      width: 96px;
      accent-color: var(--accent);
      cursor: pointer;
    }

    .player-bar__error {
      max-width: 1200px;
      margin: 0.5rem auto 0;
      font-size: 0.82rem;
      color: var(--danger);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `,
})
export class PlayerBarComponent {
  readonly station = input.required<RadioStation>();
  readonly status = input<PlayerStatus>('idle');
  readonly volume = input(0.8);
  readonly isMuted = input(false);
  readonly isFavorite = input(false);
  readonly errorMessage = input<string | null>(null);

  readonly togglePlay = output<void>();
  readonly toggleMute = output<void>();
  readonly volumeChanged = output<number>();
  readonly toggleFavorite = output<RadioStation>();
  readonly closePlayer = output<void>();

  statusLabel(): string {
    switch (this.status()) {
      case 'loading':
        return 'Conectando ao stream...';
      case 'playing':
        return 'Ao vivo';
      case 'paused':
        return 'Pausado';
      case 'error':
        return 'Falha no stream';
      default:
        return 'Pronto para ouvir';
    }
  }

  onVolumeInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = Number.parseFloat(target.value);
    if (!Number.isNaN(value)) {
      this.volumeChanged.emit(value);
    }
  }
}

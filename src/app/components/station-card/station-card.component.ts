import { Component, input, output, signal } from '@angular/core';
import { RadioStation } from '../../models/radio.models';

@Component({
  selector: 'app-station-card',
  standalone: true,
  template: `
    <article
      class="station-card"
      [class.station-card--active]="isCurrent()"
      [attr.aria-label]="'Estação ' + station().name"
    >
      <div class="station-card__top">
        <div class="station-card__logo" aria-hidden="true">
          @if (station().favicon && !faviconFailed()) {
            <img
              [src]="station().favicon"
              [alt]="''"
              loading="lazy"
              (error)="faviconFailed.set(true)"
            />
          } @else {
            <span>{{ initials() }}</span>
          }
        </div>

        <div class="station-card__meta">
          <h3 class="station-card__title" [title]="station().name">{{ station().name }}</h3>
          <p class="station-card__location">
            {{ station().country }}
            @if (station().state) {
              <span>• {{ station().state }}</span>
            }
          </p>
        </div>

        <button
          type="button"
          class="icon-btn"
          [class.icon-btn--fav]="isFavorite()"
          [attr.aria-label]="isFavorite() ? 'Remover dos favoritos' : 'Adicionar aos favoritos'"
          [attr.aria-pressed]="isFavorite()"
          (click)="favoriteToggled.emit(station())"
        >
          {{ isFavorite() ? '★' : '☆' }}
        </button>
      </div>

      <div class="station-card__specs">
        <span class="badge badge--codec">{{ station().codec }}</span>
        @if (station().bitrate > 0) {
          <span class="badge">{{ station().bitrate }} kbps</span>
        }
        <span class="badge badge--clicks">{{ station().clickCount }} acessos</span>
      </div>

      @if (station().tags.length > 0) {
        <ul class="station-card__tags" aria-label="Gêneros da estação">
          @for (tag of station().tags; track tag) {
            <li>#{{ tag }}</li>
          }
        </ul>
      }

      <div class="station-card__footer">
        <button
          type="button"
          class="play-btn"
          [class.play-btn--playing]="isCurrent() && isPlaying()"
          (click)="playRequested.emit(station())"
        >
          @if (isCurrent() && isPlaying()) {
            ⏸ Pausar transmissão
          } @else if (isCurrent()) {
            ▶ Retomar transmissão
          } @else {
            ▶ Sintonizar agora
          }
        </button>
      </div>
    </article>
  `,
  styles: `
    .station-card {
      background: rgba(17, 24, 39, 0.88);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }

    .station-card:hover {
      transform: translateY(-2px);
      border-color: rgba(245, 158, 11, 0.55);
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
    }

    .station-card--active {
      border-color: var(--accent);
      box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.35), 0 12px 28px rgba(0, 0, 0, 0.35);
    }

    .station-card__top {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .station-card__logo {
      width: 46px;
      height: 46px;
      border-radius: 10px;
      background: linear-gradient(135deg, #1e293b, #334155);
      border: 1px solid var(--border);
      display: grid;
      place-items: center;
      overflow: hidden;
      flex-shrink: 0;
      font-weight: 700;
      color: var(--accent);
      font-size: 0.95rem;
    }

    .station-card__logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .station-card__meta {
      flex: 1;
      min-width: 0;
    }

    .station-card__title {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .station-card__location {
      margin: 0.2rem 0 0;
      font-size: 0.82rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .icon-btn {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-muted);
      width: 34px;
      height: 34px;
      border-radius: 9px;
      cursor: pointer;
      display: grid;
      place-items: center;
      font-size: 1.05rem;
      transition: all 0.15s ease;
      flex-shrink: 0;
    }

    .icon-btn:hover {
      border-color: var(--accent);
      color: var(--accent);
    }

    .icon-btn--fav {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }

    .station-card__specs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .badge {
      font-size: 0.74rem;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      background: var(--surface-elevated);
      color: var(--text-muted);
      border: 1px solid var(--border);
    }

    .badge--codec {
      color: var(--cyan);
      background: var(--cyan-soft);
      border-color: rgba(56, 189, 248, 0.3);
      font-weight: 600;
    }

    .station-card__tags {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .station-card__tags li {
      font-size: 0.75rem;
      color: #cbd5e1;
      background: rgba(148, 163, 184, 0.1);
      padding: 0.18rem 0.5rem;
      border-radius: 6px;
    }

    .station-card__footer {
      margin-top: auto;
      padding-top: 0.25rem;
    }

    .play-btn {
      width: 100%;
      padding: 0.62rem 0.9rem;
      border-radius: 10px;
      border: 1px solid rgba(245, 158, 11, 0.45);
      background: var(--accent-soft);
      color: var(--accent-hover);
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .play-btn:hover {
      background: var(--accent);
      color: #0b1120;
    }

    .play-btn--playing {
      background: var(--accent);
      color: #0b1120;
    }
  `,
})
export class StationCardComponent {
  readonly station = input.required<RadioStation>();
  readonly isCurrent = input(false);
  readonly isPlaying = input(false);
  readonly isFavorite = input(false);

  readonly playRequested = output<RadioStation>();
  readonly favoriteToggled = output<RadioStation>();

  readonly faviconFailed = signal(false);

  initials(): string {
    const words = this.station().name.split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'FM';
    return words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  }
}

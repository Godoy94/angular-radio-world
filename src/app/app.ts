import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  COUNTRIES,
  GENRES,
  PlayerStatus,
  RadioStation,
} from './models/radio.models';
import { RadioApiService } from './services/radio-api.service';
import { FavoritesService } from './services/favorites.service';
import { StationCardComponent } from './components/station-card/station-card.component';
import { PlayerBarComponent } from './components/player-bar/player-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StationCardComponent, PlayerBarComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly radioApi = inject(RadioApiService);
  readonly favoritesService = inject(FavoritesService);

  readonly countries = COUNTRIES;
  readonly genres = GENRES;

  readonly selectedCountry = signal('BR');
  readonly selectedTag = signal('');
  readonly searchQuery = signal('');
  readonly activeTab = signal<'explore' | 'favorites'>('explore');

  readonly stations = signal<RadioStation[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly currentStation = signal<RadioStation | null>(null);
  readonly playerStatus = signal<PlayerStatus>('idle');
  readonly playerError = signal<string | null>(null);
  readonly volume = signal(0.8);
  readonly isMuted = signal(false);

  readonly displayedStations = computed(() =>
    this.activeTab() === 'favorites'
      ? this.favoritesService.favorites()
      : this.stations()
  );

  readonly selectedCountryLabel = computed(
    () =>
      this.countries.find((c) => c.code === this.selectedCountry())?.label ??
      this.selectedCountry()
  );

  private requestSub?: Subscription;
  private audio?: HTMLAudioElement;

  ngOnInit(): void {
    this.loadStations();
  }

  ngOnDestroy(): void {
    this.requestSub?.unsubscribe();
    this.teardownAudio();
  }

  loadStations(): void {
    this.requestSub?.unsubscribe();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.requestSub = this.radioApi
      .searchStations({
        countryCode: this.selectedCountry(),
        tag: this.selectedTag(),
        query: this.searchQuery(),
        limit: 24,
      })
      .subscribe({
        next: (list) => {
          this.stations.set(list);
          this.loading.set(false);
        },
        error: () => {
          this.stations.set([]);
          this.loading.set(false);
          this.errorMessage.set(
            'Não foi possível carregar as estações da Radio Browser API. Verifique sua conexão e tente novamente.'
          );
        },
      });
  }

  selectCountry(code: string): void {
    if (this.selectedCountry() === code && this.activeTab() === 'explore') {
      return;
    }
    this.activeTab.set('explore');
    this.selectedCountry.set(code);
    this.loadStations();
  }

  selectGenre(tag: string): void {
    this.activeTab.set('explore');
    this.selectedTag.set(tag);
    this.loadStations();
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.activeTab.set('explore');
    this.loadStations();
  }

  clearFilters(): void {
    this.selectedCountry.set('BR');
    this.selectedTag.set('');
    this.searchQuery.set('');
    this.activeTab.set('explore');
    this.loadStations();
  }

  setTab(tab: 'explore' | 'favorites'): void {
    this.activeTab.set(tab);
  }

  onPlayStation(station: RadioStation): void {
    const active = this.currentStation();
    if (active && active.id === station.id) {
      this.togglePlayPause();
      return;
    }

    this.currentStation.set(station);
    this.playerError.set(null);
    this.startAudioStream(station.streamUrl);
  }

  togglePlayPause(): void {
    if (!this.audio) {
      const station = this.currentStation();
      if (station) {
        this.startAudioStream(station.streamUrl);
      }
      return;
    }

    if (this.playerStatus() === 'playing') {
      this.audio.pause();
      this.playerStatus.set('paused');
    } else {
      this.playerStatus.set('loading');
      this.playerError.set(null);
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.playerStatus.set('error');
          this.playerError.set(
            'Não foi possível iniciar a reprodução deste stream no navegador.'
          );
        });
      }
    }
  }

  toggleMute(): void {
    const nextMuted = !this.isMuted();
    this.isMuted.set(nextMuted);
    if (this.audio) {
      this.audio.muted = nextMuted;
    }
  }

  onVolumeChanged(nextVolume: number): void {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    this.volume.set(clamped);
    this.isMuted.set(clamped === 0);
    if (this.audio) {
      this.audio.volume = clamped;
      this.audio.muted = clamped === 0;
    }
  }

  closePlayer(): void {
    this.teardownAudio();
    this.currentStation.set(null);
    this.playerStatus.set('idle');
    this.playerError.set(null);
  }

  onToggleFavorite(station: RadioStation): void {
    this.favoritesService.toggleFavorite(station);
  }

  private startAudioStream(url: string): void {
    this.teardownAudio();
    this.playerStatus.set('loading');

    const audio = new Audio(url);
    audio.preload = 'none';
    audio.volume = this.volume();
    audio.muted = this.isMuted();

    audio.addEventListener('playing', () => {
      this.playerStatus.set('playing');
      this.playerError.set(null);
    });
    audio.addEventListener('pause', () => {
      if (this.playerStatus() !== 'error') {
        this.playerStatus.set('paused');
      }
    });
    audio.addEventListener('error', () => {
      this.playerStatus.set('error');
      this.playerError.set(
        'A emissora está indisponível ou bloqueada por CORS/HTTPS neste momento.'
      );
    });

    this.audio = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        this.playerStatus.set('error');
        this.playerError.set(
          'Não foi possível iniciar a reprodução automática. Tente novamente ou escolha outra estação.'
        );
      });
    }
  }

  private teardownAudio(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = undefined;
    }
  }
}

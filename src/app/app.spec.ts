import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { vi } from 'vitest';
import { App } from './app';
import { RADIO_BROWSER_API_URL } from './services/radio-api.service';
import { RadioBrowserApiStation } from './models/radio.models';

const sampleApiStations: RadioBrowserApiStation[] = [
  {
    stationuuid: 'br-1',
    name: 'Rádio MPB Brasil',
    url: 'https://stream.example.com/mpb.mp3',
    url_resolved: 'https://stream.example.com/mpb.mp3',
    homepage: 'https://mpb.example.com',
    favicon: '',
    tags: 'mpb,pop',
    country: 'Brazil',
    countrycode: 'BR',
    state: 'São Paulo',
    language: 'portuguese',
    votes: 100,
    codec: 'MP3',
    bitrate: 128,
    clickcount: 850,
  },
  {
    stationuuid: 'br-2',
    name: 'Jazz Paulista FM',
    url: 'https://stream.example.com/jazz.mp3',
    url_resolved: 'https://stream.example.com/jazz.mp3',
    homepage: '',
    favicon: '',
    tags: 'jazz,lofi',
    country: 'Brazil',
    countrycode: 'BR',
    state: 'São Paulo',
    language: 'portuguese',
    votes: 75,
    codec: 'AAC',
    bitrate: 96,
    clickcount: 540,
  },
];

describe('App (Rádio Global)', () => {
  let fixture: ComponentFixture<App>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows loading skeletons before initial BR response arrives and then renders stations', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.skeleton-card').length).toBe(6);

    const req = httpMock.expectOne(
      (r) => r.url === RADIO_BROWSER_API_URL && r.params.get('countrycode') === 'BR'
    );
    req.flush(sampleApiStations);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('app-station-card');
    expect(cards.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Rádio MPB Brasil');
    expect(fixture.nativeElement.textContent).toContain('Jazz Paulista FM');
  });

  it('displays error state and retries when retry button is clicked', () => {
    fixture.detectChanges();
    const firstReq = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    firstReq.flush('Error', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Erro ao conectar à Radio Browser API');

    const retryBtn = fixture.nativeElement.querySelector('.retry-btn') as HTMLButtonElement;
    retryBtn.click();
    fixture.detectChanges();

    const retryReq = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    retryReq.flush(sampleApiStations);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-station-card').length).toBe(2);
  });

  it('displays empty state when no stations are returned and resets filters', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhuma estação encontrada');

    const resetBtn = fixture.nativeElement.querySelector('.retry-btn') as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    expect(req.request.params.get('countrycode')).toBe('BR');
    req.flush(sampleApiStations);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-station-card').length).toBe(2);
  });

  it('switches country and fetches stations for selected country', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    fixture.componentInstance.selectCountry('JP');
    fixture.detectChanges();

    const jpReq = httpMock.expectOne(
      (r) => r.url === RADIO_BROWSER_API_URL && r.params.get('countrycode') === 'JP'
    );
    jpReq.flush([{ ...sampleApiStations[0], stationuuid: 'jp-1', name: 'Tokyo FM', countrycode: 'JP', country: 'Japan' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Tokyo FM');
    expect(fixture.nativeElement.textContent).toContain('Japão');
  });

  it('filters by genre tag chip', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    fixture.componentInstance.selectGenre('rock');
    fixture.detectChanges();

    const rockReq = httpMock.expectOne(
      (r) => r.url === RADIO_BROWSER_API_URL && r.params.get('tag') === 'rock'
    );
    rockReq.flush(sampleApiStations);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('#rock');
  });

  it('submits search query to API', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('#station-search') as HTMLInputElement;
    input.value = 'Eldorado';
    input.dispatchEvent(new Event('input'));

    const form = fixture.nativeElement.querySelector('.search-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const searchReq = httpMock.expectOne(
      (r) => r.url === RADIO_BROWSER_API_URL && r.params.get('name') === 'Eldorado'
    );
    searchReq.flush(sampleApiStations);
    fixture.detectChanges();

    expect(fixture.componentInstance.searchQuery()).toBe('Eldorado');
  });

  it('saves favorites and displays them in the Favoritas tab', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    const firstFavBtn = fixture.nativeElement.querySelector('.icon-btn') as HTMLButtonElement;
    firstFavBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.favoritesService.count()).toBe(1);

    fixture.componentInstance.setTab('favorites');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-station-card').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Suas Estações Favoritas');
  });

  it('opens player bar when tuning a station and supports mute, volume and close', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    const firstPlayBtn = fixture.nativeElement.querySelector('.play-btn') as HTMLButtonElement;
    firstPlayBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-player-bar')).not.toBeNull();
    expect(fixture.componentInstance.currentStation()?.id).toBe('br-1');

    fixture.componentInstance.toggleMute();
    expect(fixture.componentInstance.isMuted()).toBe(true);

    fixture.componentInstance.onVolumeChanged(0.5);
    expect(fixture.componentInstance.volume()).toBe(0.5);
    expect(fixture.componentInstance.isMuted()).toBe(false);

    fixture.componentInstance.closePlayer();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-player-bar')).toBeNull();
  });

  it('shows empty favorites message when switching to Favoritas with none saved', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    fixture.componentInstance.setTab('favorites');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhuma estação favorita ainda');
  });

  it('toggles play/pause when clicking same active station', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL).flush(sampleApiStations);
    fixture.detectChanges();

    const firstStation = fixture.componentInstance.stations()[0];
    fixture.componentInstance.onPlayStation(firstStation);
    fixture.componentInstance.playerStatus.set('playing');

    fixture.componentInstance.onPlayStation(firstStation);
    expect(fixture.componentInstance.playerStatus()).toBe('paused');
  });
});

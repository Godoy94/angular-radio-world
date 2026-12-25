import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerBarComponent } from './player-bar.component';
import { RadioStation } from '../../models/radio.models';

const station: RadioStation = {
  id: 'st-p1',
  name: 'Lo-Fi Beats Radio',
  streamUrl: 'https://stream.example.com/lofi.mp3',
  homepage: '',
  favicon: '',
  tags: ['lofi'],
  country: 'Japan',
  countryCode: 'JP',
  state: 'Tokyo',
  language: 'japanese',
  codec: 'MP3',
  bitrate: 192,
  votes: 200,
  clickCount: 1500,
};

describe('PlayerBarComponent', () => {
  let fixture: ComponentFixture<PlayerBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerBarComponent);
    fixture.componentRef.setInput('station', station);
    fixture.detectChanges();
  });

  it('renders station name and status label', () => {
    fixture.componentRef.setInput('status', 'playing');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Lo-Fi Beats Radio');
    expect(el.textContent).toContain('Ao vivo');
    expect(el.textContent).toContain('MP3 192 kbps');
  });

  it('displays loading and error statuses correctly', () => {
    fixture.componentRef.setInput('status', 'loading');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Conectando ao stream...');

    fixture.componentRef.setInput('status', 'error');
    fixture.componentRef.setInput('errorMessage', 'Stream indisponível');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Falha no stream');
    expect(fixture.nativeElement.textContent).toContain('Stream indisponível');
  });

  it('emits togglePlay, toggleMute, toggleFavorite and closePlayer events', () => {
    let playCount = 0;
    let muteCount = 0;
    let favStation: RadioStation | undefined;
    let closed = false;

    fixture.componentInstance.togglePlay.subscribe(() => playCount++);
    fixture.componentInstance.toggleMute.subscribe(() => muteCount++);
    fixture.componentInstance.toggleFavorite.subscribe((s) => (favStation = s));
    fixture.componentInstance.closePlayer.subscribe(() => (closed = true));

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    buttons[1].click();
    buttons[2].click();
    buttons[3].click();

    expect(playCount).toBe(1);
    expect(muteCount).toBe(1);
    expect(favStation?.id).toBe('st-p1');
    expect(closed).toBe(true);
  });

  it('emits volumeChanged when range slider moves', () => {
    let received: number | undefined;
    fixture.componentInstance.volumeChanged.subscribe((v) => (received = v));

    const slider = fixture.nativeElement.querySelector('input[type="range"]') as HTMLInputElement;
    slider.value = '0.45';
    slider.dispatchEvent(new Event('input'));

    expect(received).toBe(0.45);
  });
});

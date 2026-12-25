import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StationCardComponent } from './station-card.component';
import { RadioStation } from '../../models/radio.models';

const station: RadioStation = {
  id: 'st-card-1',
  name: 'Nova Brasil FM',
  streamUrl: 'https://stream.example.com/novabrasil.mp3',
  homepage: '',
  favicon: '',
  tags: ['mpb', 'brazilian'],
  country: 'Brazil',
  countryCode: 'BR',
  state: 'Rio de Janeiro',
  language: 'portuguese',
  codec: 'AAC',
  bitrate: 96,
  votes: 55,
  clickCount: 320,
};

describe('StationCardComponent', () => {
  let fixture: ComponentFixture<StationCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StationCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StationCardComponent);
    fixture.componentRef.setInput('station', station);
    fixture.detectChanges();
  });

  it('renders station title, location, codec, bitrate and tags', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Nova Brasil FM');
    expect(el.textContent).toContain('Brazil');
    expect(el.textContent).toContain('Rio de Janeiro');
    expect(el.textContent).toContain('AAC');
    expect(el.textContent).toContain('96 kbps');
    expect(el.textContent).toContain('#mpb');
  });

  it('renders initials fallback when favicon is empty', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.station-card__logo')?.textContent?.trim()).toBe('NB');
  });

  it('emits playRequested when tune button is clicked', () => {
    const emitted: RadioStation[] = [];
    fixture.componentInstance.playRequested.subscribe((s) => emitted.push(s));

    const playBtn = fixture.nativeElement.querySelector('.play-btn') as HTMLButtonElement;
    playBtn.click();

    expect(emitted).toEqual([station]);
  });

  it('emits favoriteToggled when star button is clicked', () => {
    const emitted: RadioStation[] = [];
    fixture.componentInstance.favoriteToggled.subscribe((s) => emitted.push(s));

    const favBtn = fixture.nativeElement.querySelector('.icon-btn') as HTMLButtonElement;
    favBtn.click();

    expect(emitted).toEqual([station]);
  });

  it('shows active pause label when station is current and playing', () => {
    fixture.componentRef.setInput('isCurrent', true);
    fixture.componentRef.setInput('isPlaying', true);
    fixture.detectChanges();

    const playBtn = fixture.nativeElement.querySelector('.play-btn') as HTMLButtonElement;
    expect(playBtn.textContent).toContain('Pausar transmissão');
  });

  it('marks favorite button with aria-pressed when favorite', () => {
    fixture.componentRef.setInput('isFavorite', true);
    fixture.detectChanges();

    const favBtn = fixture.nativeElement.querySelector('.icon-btn') as HTMLButtonElement;
    expect(favBtn.getAttribute('aria-pressed')).toBe('true');
    expect(favBtn.textContent?.trim()).toBe('★');
  });
});

import { TestBed } from '@angular/core/testing';
import {
  FAVORITES_STORAGE_KEY,
  FavoritesService,
} from './favorites.service';
import { RadioStation } from '../models/radio.models';

const sampleStation: RadioStation = {
  id: 'st-10',
  name: 'Rádio Eldorado FM',
  streamUrl: 'https://stream.example.com/eldorado.mp3',
  homepage: 'https://eldorado.example.com',
  favicon: '',
  tags: ['mpb', 'jazz'],
  country: 'Brazil',
  countryCode: 'BR',
  state: 'São Paulo',
  language: 'portuguese',
  codec: 'MP3',
  bitrate: 128,
  votes: 88,
  clickCount: 410,
};

const secondStation: RadioStation = {
  ...sampleStation,
  id: 'st-20',
  name: 'BBC Radio 6 Music',
  country: 'United Kingdom',
  countryCode: 'GB',
};

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('starts empty when localStorage has no favorites', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.favorites()).toEqual([]);
    expect(service.count()).toBe(0);
    expect(service.isFavorite('st-10')).toBe(false);
  });

  it('adds and persists a favorite station', () => {
    const service = TestBed.inject(FavoritesService);
    const added = service.toggleFavorite(sampleStation);
    expect(added).toBe(true);
    expect(service.count()).toBe(1);
    expect(service.isFavorite('st-10')).toBe(true);

    const saved = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]');
    expect(saved.length).toBe(1);
    expect(saved[0].id).toBe('st-10');
  });

  it('removes an existing favorite on second toggle', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggleFavorite(sampleStation);
    const addedAgain = service.toggleFavorite(sampleStation);

    expect(addedAgain).toBe(false);
    expect(service.count()).toBe(0);
    expect(service.isFavorite('st-10')).toBe(false);
  });

  it('prepends newest favorite and clears all favorites', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggleFavorite(sampleStation);
    service.toggleFavorite(secondStation);

    expect(service.favorites().map((s) => s.id)).toEqual(['st-20', 'st-10']);

    service.clearFavorites();
    expect(service.count()).toBe(0);
    expect(localStorage.getItem(FAVORITES_STORAGE_KEY)).toBe('[]');
  });

  it('hydrates valid stations from localStorage on creation', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([sampleStation]));
    const service = TestBed.inject(FavoritesService);
    expect(service.count()).toBe(1);
    expect(service.isFavorite('st-10')).toBe(true);
  });

  it('recovers gracefully from malformed JSON in localStorage', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, '{not-valid-json');
    const service = TestBed.inject(FavoritesService);
    expect(service.favorites()).toEqual([]);
  });
});

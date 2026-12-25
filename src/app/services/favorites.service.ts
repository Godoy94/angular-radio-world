import { Injectable, computed, signal } from '@angular/core';
import { RadioStation } from '../models/radio.models';

export const FAVORITES_STORAGE_KEY = 'radio-world:favorites:v1';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly itemsSignal = signal<RadioStation[]>(this.loadFromStorage());

  readonly favorites = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);
  readonly favoriteIds = computed(
    () => new Set(this.itemsSignal().map((station) => station.id))
  );

  isFavorite(stationId: string): boolean {
    return this.favoriteIds().has(stationId);
  }

  toggleFavorite(station: RadioStation): boolean {
    const current = this.itemsSignal();
    const exists = current.some((item) => item.id === station.id);
    const updated = exists
      ? current.filter((item) => item.id !== station.id)
      : [station, ...current];

    this.itemsSignal.set(updated);
    this.saveToStorage(updated);
    return !exists;
  }

  clearFavorites(): void {
    this.itemsSignal.set([]);
    this.saveToStorage([]);
  }

  private loadFromStorage(): RadioStation[] {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is RadioStation =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as RadioStation).id === 'string' &&
          typeof (item as RadioStation).name === 'string' &&
          typeof (item as RadioStation).streamUrl === 'string'
      );
    } catch {
      return [];
    }
  }

  private saveToStorage(stations: RadioStation[]): void {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(stations));
    } catch {
      // Storage quota or restricted environment
    }
  }
}

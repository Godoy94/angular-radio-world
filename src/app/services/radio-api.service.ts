import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  RadioBrowserApiStation,
  RadioSearchParams,
  RadioStation,
} from '../models/radio.models';

export const RADIO_BROWSER_API_URL =
  'https://de1.api.radio-browser.info/json/stations/search';

@Injectable({
  providedIn: 'root',
})
export class RadioApiService {
  private readonly http = inject(HttpClient);

  searchStations(params: RadioSearchParams): Observable<RadioStation[]> {
    let httpParams = new HttpParams()
      .set('limit', String(params.limit ?? 24))
      .set('order', 'clickcount')
      .set('reverse', 'true')
      .set('hidebroken', 'true');

    if (params.countryCode && params.countryCode !== 'ALL') {
      httpParams = httpParams.set('countrycode', params.countryCode);
    }

    const trimmedTag = params.tag.trim();
    if (trimmedTag) {
      httpParams = httpParams.set('tag', trimmedTag);
    }

    const trimmedQuery = params.query.trim();
    if (trimmedQuery) {
      httpParams = httpParams.set('name', trimmedQuery);
    }

    return this.http
      .get<RadioBrowserApiStation[]>(RADIO_BROWSER_API_URL, { params: httpParams })
      .pipe(
        map((items) =>
          items
            .map((raw) => this.normalizeStation(raw))
            .filter((station) => Boolean(station.streamUrl && station.name))
        )
      );
  }

  private normalizeStation(raw: RadioBrowserApiStation): RadioStation {
    const streamUrl = (raw.url_resolved || raw.url || '').trim();
    const tags = (raw.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 4);

    return {
      id: raw.stationuuid,
      name: (raw.name || '').trim(),
      streamUrl,
      homepage: (raw.homepage || '').trim(),
      favicon: (raw.favicon || '').trim(),
      tags,
      country: (raw.country || '').trim() || raw.countrycode || 'Internacional',
      countryCode: (raw.countrycode || '').toUpperCase(),
      state: (raw.state || '').trim(),
      language: (raw.language || '').trim(),
      codec: (raw.codec || 'STREAM').toUpperCase(),
      bitrate: Number.isFinite(raw.bitrate) ? raw.bitrate : 0,
      votes: Number.isFinite(raw.votes) ? raw.votes : 0,
      clickCount: Number.isFinite(raw.clickcount) ? raw.clickcount : 0,
    };
  }
}

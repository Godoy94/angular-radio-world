import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  RADIO_BROWSER_API_URL,
  RadioApiService,
} from './radio-api.service';
import { RadioBrowserApiStation, RadioStation } from '../models/radio.models';

const mockRawStation: RadioBrowserApiStation = {
  stationuuid: 'st-1',
  name: '  Antena 1 FM  ',
  url: 'https://stream.example.com/raw',
  url_resolved: 'https://stream.example.com/antena1.mp3',
  homepage: 'https://antena1.com.br',
  favicon: 'https://antena1.com.br/icon.png',
  tags: 'pop, adult contemporary, mpb, flashbacks, extra-tag',
  country: 'Brazil',
  countrycode: 'br',
  state: 'São Paulo',
  language: 'portuguese',
  votes: 120,
  codec: 'mp3',
  bitrate: 128,
  clickcount: 950,
};

describe('RadioApiService', () => {
  let service: RadioApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RadioApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests stations with default sorting and countrycode', () => {
    let result: RadioStation[] = [];
    service
      .searchStations({ countryCode: 'BR', tag: '', query: '' })
      .subscribe((data) => (result = data));

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('countrycode')).toBe('BR');
    expect(req.request.params.get('limit')).toBe('24');
    expect(req.request.params.get('order')).toBe('clickcount');
    expect(req.request.params.get('reverse')).toBe('true');
    expect(req.request.params.get('hidebroken')).toBe('true');
    expect(req.request.params.has('tag')).toBe(false);
    expect(req.request.params.has('name')).toBe(false);

    req.flush([mockRawStation]);
    expect(result.length).toBe(1);
    expect(result[0].name).toBe('Antena 1 FM');
    expect(result[0].streamUrl).toBe('https://stream.example.com/antena1.mp3');
    expect(result[0].codec).toBe('MP3');
    expect(result[0].countryCode).toBe('BR');
    expect(result[0].tags).toEqual(['pop', 'adult contemporary', 'mpb', 'flashbacks']);
  });

  it('omits countrycode when ALL is selected', () => {
    service
      .searchStations({ countryCode: 'ALL', tag: 'jazz', query: 'smooth', limit: 12 })
      .subscribe();

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    expect(req.request.params.has('countrycode')).toBe(false);
    expect(req.request.params.get('tag')).toBe('jazz');
    expect(req.request.params.get('name')).toBe('smooth');
    expect(req.request.params.get('limit')).toBe('12');
    req.flush([]);
  });

  it('filters out stations missing streamUrl or name', () => {
    let result: RadioStation[] = [];
    service
      .searchStations({ countryCode: 'BR', tag: '', query: '' })
      .subscribe((data) => (result = data));

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    req.flush([
      mockRawStation,
      { ...mockRawStation, stationuuid: 'st-2', url: '', url_resolved: '' },
      { ...mockRawStation, stationuuid: 'st-3', name: '   ' },
    ]);

    expect(result.length).toBe(1);
    expect(result[0].id).toBe('st-1');
  });

  it('falls back to raw url when url_resolved is empty', () => {
    let result: RadioStation[] = [];
    service
      .searchStations({ countryCode: 'PT', tag: '', query: '' })
      .subscribe((data) => (result = data));

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    req.flush([{ ...mockRawStation, url_resolved: '', url: 'https://fallback.fm/live' }]);

    expect(result[0].streamUrl).toBe('https://fallback.fm/live');
  });

  it('propagates HTTP errors to subscribers', () => {
    let failed = false;
    service
      .searchStations({ countryCode: 'BR', tag: '', query: '' })
      .subscribe({
        error: () => (failed = true),
      });

    const req = httpMock.expectOne((r) => r.url === RADIO_BROWSER_API_URL);
    req.flush('Server Error', { status: 503, statusText: 'Service Unavailable' });
    expect(failed).toBe(true);
  });
});

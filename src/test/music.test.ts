import { describe, expect, it } from "vitest";
import { ARTISTS, dashboardSongRows, dashboardSongs, inRange, songCover, yearDetail, yearSummaries, type Scrobble } from "@/lib/music";

describe("Music catalog", () => {
  it("provides a portrait and album artwork for every artist and song", () => {
    expect(ARTISTS).toHaveLength(24);
    for (const artist of ARTISTS) {
      expect(artist.portrait).toMatch(/^\/__l5e\/assets-v1\//);
      expect(artist.albums.length).toBeGreaterThan(0);
      for (const album of artist.albums) {
        expect(album.cover).toMatch(/^\/__l5e\/assets-v1\//);
        for (const track of album.tracks) expect(songCover(artist.slug, track)).toBeTruthy();
      }
    }
  });
  it("shows at least 5 similar artists, led by the same music genre", () => {
    for (const artist of ARTISTS) {
      expect(artist.similar.length).toBeGreaterThanOrEqual(5);
      expect(artist.similar).not.toContain(artist.slug);
      const sameGenre = ARTISTS.filter((b) => b !== artist && b.genre === artist.genre);
      const expected = Math.min(sameGenre.length, 6);
      const leading = artist.similar.slice(0, expected).map((slug) => ARTISTS.find((b) => b.slug === slug));
      for (const b of leading) expect(b?.genre).toBe(artist.genre);
    }
  });
  it("replaces excess Phoebe Bridgers and Radiohead songs with other artists", () => {
    const list: Scrobble[] = [];
    for (const [artist, base] of [["phoebe-bridgers", 100], ["radiohead", 90], ["mitski", 50], ["sza", 40]] as const) {
      for (let song = 0; song < 4; song++) {
        for (let play = 0; play < base - song; play++) list.push({ artist, track: `song ${song}`, album: "album", ts: 0 });
      }
    }
    const songs = dashboardSongs(list);
    expect(songs).toHaveLength(10);
    expect(songs.filter(([key]) => key.startsWith("phoebe-bridgers|")).length).toBe(2);
    expect(songs.filter(([key]) => key.startsWith("radiohead|")).length).toBe(2);
    expect(songs.some(([key]) => key.startsWith("mitski|"))).toBe(true);
    expect(dashboardSongs(inRange("30d"))).toHaveLength(10);
  });
  it("fills the dashboard song chart to 10 rows like the artist pages", () => {
    const list: Scrobble[] = [
      { artist: "mitski", album: "Be the Cowboy", track: "Nobody", ts: 0 },
      { artist: "mitski", album: "Be the Cowboy", track: "Nobody", ts: 0 },
      { artist: "sza", album: "Ctrl", track: "The Weekends", ts: 0 },
    ];
    const rows = dashboardSongRows(list);
    expect(rows).toHaveLength(10);
    expect(rows.slice(0, 2)).toEqual([["mitski|Nobody", 2], ["sza|The Weekends", 1]]);
    for (const [key, plays] of rows.slice(2)) {
      const [slug, track] = key.split("|");
      expect(ARTISTS.find((a) => a.slug === slug)?.albums.some((al) => al.tracks.includes(track!))).toBe(true);
      expect(plays).toBe(0);
    }
  });
  it("shows 10 dashboard songs for every time range", () => {
    for (const range of ["24h", "7d", "14d", "30d"] as const) {
      const rows = dashboardSongRows(inRange(range));
      expect(rows).toHaveLength(10);
      expect(new Set(rows.map(([key]) => key)).size).toBe(10);
    }
  });
});

describe("Year retention", () => {
  it("splits every artist into exactly one discovery year", () => {
    const summaries = yearSummaries();
    expect(summaries.length).toBeGreaterThanOrEqual(2);
    expect(summaries.reduce((s, y) => s + y.discovered, 0)).toBe(ARTISTS.length);
    for (const y of summaries) {
      expect(y.still).toBeLessThanOrEqual(y.discovered);
      expect(y.top.length).toBeGreaterThan(0);
    }
  });
  it("details a year with a retention curve and still/faded lists", () => {
    const first = yearSummaries()[0];
    expect(first).toBeDefined();
    const d = yearDetail(first!.year);
    expect(d).toBeTruthy();
    expect(d!.stats.length).toBe(first!.discovered);
    expect(d!.still.length + d!.faded.length).toBe(first!.discovered);
    expect(d!.curve[d!.curve.length - 1]?.label).toBe("hoje");
    for (const c of d!.curve) {
      expect(c.pct).toBeGreaterThan(0);
      expect(c.pct).toBeLessThanOrEqual(1);
    }
    expect(d!.yearPlays).toBeGreaterThan(0);
    expect(d!.newShare).toBeGreaterThan(0);
    expect(d!.newShare).toBeLessThanOrEqual(1);
    expect(yearDetail(1900)).toBeNull();
  });
});
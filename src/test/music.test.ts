import { describe, expect, it } from "vitest";
import { ARTISTS, dashboardSongs, inRange, songCover, type Scrobble } from "@/lib/music";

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
});
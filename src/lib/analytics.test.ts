import { describe, expect, it } from "vitest";
import { cleanPage, isBot, parseUserAgent, primaryLanguage, referrerHost } from "./analytics";
import { parseConsent } from "./consent";

const UA = {
  chromeWin: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/604.1",
  androidPhone: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  androidTablet: "Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  firefoxLinux: "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
};

describe("parseUserAgent", () => {
  it("detecta dispositivo, navegador y sistema", () => {
    expect(parseUserAgent(UA.chromeWin)).toEqual({ device: "desktop", browser: "Chrome", os: "Windows" });
    expect(parseUserAgent(UA.edge).browser).toBe("Edge");
    expect(parseUserAgent(UA.iphone)).toEqual({ device: "mobile", browser: "Safari", os: "iOS" });
    expect(parseUserAgent(UA.ipad).device).toBe("tablet");
    expect(parseUserAgent(UA.androidPhone)).toEqual({ device: "mobile", browser: "Chrome", os: "Android" });
    expect(parseUserAgent(UA.androidTablet).device).toBe("tablet");
    expect(parseUserAgent(UA.firefoxLinux)).toEqual({ device: "desktop", browser: "Firefox", os: "Linux" });
  });
  it("reconoce bots", () => {
    expect(isBot("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot(UA.chromeWin)).toBe(false);
  });
});

describe("cleanPage", () => {
  it("se queda con la ruta y la búsqueda", () => {
    expect(cleanPage("/games/elden-ring?x=1")).toEqual({ path: "/games/elden-ring", query: null });
    expect(cleanPage("/search?q=  Zelda ")).toEqual({ path: "/search", query: "zelda" });
    expect(cleanPage("/u/ana/")).toEqual({ path: "/u/ana", query: null });
    expect(cleanPage("/")).toEqual({ path: "/", query: null });
  });
  it("ignora admin, API y ficheros", () => {
    expect(cleanPage("/admin/users")).toBeNull();
    expect(cleanPage("/api/games")).toBeNull();
    expect(cleanPage("/favicon.ico")).toBeNull();
  });
});

describe("referrer, idioma y consentimiento", () => {
  it("solo guarda webs externas", () => {
    expect(referrerHost("https://www.google.com/search?q=x", "localhost:3000")).toBe("google.com");
    expect(referrerHost("http://localhost:3000/games", "localhost:3000")).toBeNull();
    expect(referrerHost("no es url", "x")).toBeNull();
  });
  it("lee el idioma principal", () => {
    expect(primaryLanguage("es-ES,es;q=0.9,en;q=0.8")).toBe("es");
    expect(primaryLanguage(null)).toBeNull();
  });
  it("solo acepta valores conocidos", () => {
    expect(parseConsent("all")).toBe("all");
    expect(parseConsent("necessary")).toBe("necessary");
    expect(parseConsent("yes")).toBeNull();
  });
});

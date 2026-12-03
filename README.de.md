# 十六 CAD · dsh-shiliu-cad-preview

Öffnen Sie DWG-/DXF-Zeichnungen direkt in DeepSeek Harness. Parsen und Rendern laufen in der Seite, im Rust/WebAssembly-Kern [`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) — Zeichnungsdaten werden nie hochgeladen, und kein CAD-Server ist beteiligt.

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · Deutsch · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="Das Panel 十六 CAD im dunklen Theme" width="900">

Panel, Zeichnungsliste und Betrachter teilen sich ein Seitenleisten-Panel; die Aufnahme oben zeigt die integrierte Beispielzeichnung im dunklen Theme.

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="Das Panel 十六 CAD im hellen Theme" width="900">

Das helle Theme schaltet nur den Hintergrund um — die Farben stammen weiterhin aus den Layern der Zeichnung selbst.

## Installation

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

Sie können `dsh-shiliu-cad-preview` auch unter **Plugins** suchen. `shiliu-cad-core` wird als Abhängigkeit installiert (etwa 10 MB entpackt: eine 3.6 MB große wasm-Binärdatei, die 6.2 MB große integrierte Beispielzeichnung und rund 180 KB Skripte).

## Verwendung

Klicken Sie in der Seitenleiste auf **十六 CAD** und wählen Sie eine Zeichnung:

- Integrierte Beispielzeichnung: `AC-02-D_t8.dwg` (3.43 M Segmente, 1,902 Texte, 2,261 Füllungen)
- Lokale Dateien: `.dwg` / `.dxf` unter `$DSH_HOME/shiliu-cad/files/`; Sie können im Panel auch **打开本地文件** (Lokale Datei öffnen) drücken oder eine Datei auf den Betrachter ziehen
- **最近** (Zuletzt): Zeichnungen nach dem Zeitpunkt des letzten Öffnens sortiert (höchstens 24 Einträge)

Bedienung: Das Mausrad zoomt um den Cursor, Ziehen verschiebt den Ausschnitt, ein Doppelklick passt die Zeichnung ein, auf Touchscreens lässt sich mit zwei Fingern zoomen; `Alt`/`Option` plus zwei Klicks misst Entfernung und Richtungswinkel, `Esc` hebt die Messung auf. Am unteren Rand des Panels wechseln Sie zwischen **自动 / 浅色 / 深色** (automatisch / hell / dunkel); „automatisch“ folgt dem Erscheinungsbild des Systems.

## Funktionsumfang

- DWG (Container R2004 / R2010) und ASCII-DXF: Linien, Bögen, Polylinien, Füllungen, Text, Blockinstanzen, Attributtext, Bemaßungen, Linientypen (Strichmuster) und Linienbreiten
- Klicken Sie auf ein Segment, um es hervorzuheben (Shift/Cmd fügt bis zu 64 Segmente hinzu); `Esc` oder ein Klick auf leeren Raum hebt die Auswahl auf
- Die Farben stammen aus den Layerfarben der Zeichnung selbst; das dunkle/helle Theme schaltet nur den Hintergrund um
- Beim Öffnen einer großen Zeichnung läuft das Parsen in einem Module Worker, während der Hauptthread nur hochlädt und rendert
- Aufgeteilte Szene (`.cads` v3) mit Culling pro Chunk: Verschieben und Zoomen rastern die Seite nie neu, und bei unveränderter Ansicht wird nichts neu gezeichnet

## Leistung (echte Zeichnungen, Apple M5 / Metal, 1440×940)

| Zeichnung | Segmente | Texte | Füllungen | Frame | wasm-Heap-Spitze |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg (6.2 MB) | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg (1.3 MB) | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Das Dekodieren einer großen Zeichnung (etwa 30 ms) findet im Worker statt; der Hauptthread übernimmt nur den GPU-Upload, sodass das Panel während des Öffnens einer Zeichnung interaktiv bleibt.

## Grenzen

- Die DWG-Unterstützung umfasst die Containerfamilien R2004 / R2010; Bildelemente, die auf externe Rasterdateien verweisen, sowie Ansichtsfenster von Papierbereich-Layouts werden noch nicht gezeichnet.
- DXF SPLINE, 3DFACE, Xrefs, eigenständige ELLIPSE und SHX-Schriften werden noch nicht unterstützt; Schraffurfüllungen werden analytisch unter 45° gezeichnet.

## Lizenz

MIT. Die Kernkomponente `shiliu-cad-core` steht unter Apache-2.0.

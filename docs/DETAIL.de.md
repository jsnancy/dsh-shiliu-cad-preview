# 十六 CAD

Öffnen Sie DWG-/DXF-Zeichnungen direkt in der Seitenleiste von DeepSeek Harness. Die Zeichnungsdaten bleiben auf Ihrem Rechner: Parsen, Expandieren und Rendern laufen vollständig im Rust/WebAssembly-Kern in der Seite, ohne dass etwas hochgeladen wird.

[English](DETAIL.md) · [简体中文](DETAIL.zh-CN.md) · [繁體中文](DETAIL.zh-TW.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · Deutsch · [Français](DETAIL.fr.md) · [العربية](DETAIL.ar.md)

## Oberfläche

Klicken Sie in der Seitenleiste auf **十六 CAD**, um das Panel zu öffnen: links die Zeichnungsliste, rechts der Betrachter.

![Das Panel 十六 CAD, dunkles Theme](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

![Das Panel 十六 CAD, helles Theme](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png)

Die Liste hat drei Gruppen: **图纸** (Zeichnung; die integrierte Beispielzeichnung), **我的图纸** (Meine Zeichnungen; lokale Dateien unter `$DSH_HOME/shiliu-cad/files/`) und **最近** (Zuletzt; nach Öffnungszeit, höchstens 24 Einträge). Unten befinden sich der Umschalter für das Erscheinungsbild (automatisch / hell / dunkel) und **打开本地文件** (Lokale Datei öffnen).

## Funktionsumfang

- Öffnet DWG (Container R2004 / R2010) und ASCII-DXF und zeichnet Linien, Bögen, Polylinien, Füllungen, Text, Blockinstanzen, Attributtext und Bemaßungen (Bemaßungslinien, Pfeile, Beschriftungen)
- Die Farben stammen aus den Layerfarben der Zeichnung selbst; das dunkle/helle Theme schaltet nur den Hintergrund um
- Das Mausrad zoomt um den Cursor, Ziehen verschiebt den Ausschnitt, ein Doppelklick passt die Zeichnung ein, zwei Finger zoomen per Pinch
- `Alt`/`Option` plus zwei Klicks misst Entfernung und Richtungswinkel; `Esc` hebt die Messung auf
- Klicken Sie auf ein Segment, um es hervorzuheben (Shift/Cmd fügt bis zu 64 Segmente hinzu); `Esc` oder ein Klick auf leeren Raum hebt die Auswahl auf — die Auswahlgranularität ist ein Segment
- Große Zeichnungen werden in einem Module Worker geparst, während die Seite interaktiv bleibt; bei unveränderter Ansicht wird nichts neu gezeichnet
- Papierbereich-Layouts lassen sich über die Kommandozeile exportieren und anschließend öffnen (siehe Grenzen)

## So verwenden Sie es

1. Klicken Sie in der Seitenleiste auf **十六 CAD**.
2. Wählen Sie eine Zeichnung (die integrierte Beispielzeichnung oder eine lokale Datei); das Panel öffnet sie in derselben Ansichtsseite, die das Plugin bereitstellt. Sie können auch **打开本地文件** (Lokale Datei öffnen) drücken oder eine `.dwg` / `.dxf` auf den Betrachter ziehen.

Zeichnungen liegen in `$DSH_HOME/shiliu-cad/files/`; ein einzelner Upload ist auf 300 MB begrenzt.

## Leistung (echte Zeichnungen, Apple M5 / Metal, 1440×940)

| Zeichnung | Segmente | Texte | Füllungen | Frame | wasm-Heap-Spitze |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Das Dekodieren (etwa 30 ms) findet vollständig im Worker statt, und der Hauptthread übernimmt nur den GPU-Upload; während des Öffnens läuft daher kein Long Task über 54 ms.

## Grenzen

- Die DWG-Unterstützung umfasst derzeit die Containerfamilien R2004 / R2010.
- Bildelemente, die auf externe Rasterdateien verweisen, werden noch nicht gezeichnet; DXF SPLINE, 3DFACE, Xrefs und SHX-Schriften werden ebenfalls nicht unterstützt.
- Die Vorschau rendert den Modellbereich, wobei Bemaßungslinien, Pfeile und Beschriftungen vollständig expandiert sind; Papierbereich-Layouts lassen sich mit `dwg-rs <file> --tocads <out> --paper` exportieren und anschließend öffnen — die Vorschau selbst wechselt keine Layouts.
- Eine einzelne Szene ist durch den wasm32-Adressraum begrenzt; eine Zeichnung mit 5 M Segmenten wurde getestet und funktioniert.

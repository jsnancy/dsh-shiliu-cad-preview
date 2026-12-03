# 十六 CAD

Ouvrez des dessins DWG / DXF directement dans la barre latérale de DeepSeek Harness. Les octets du dessin restent sur votre machine : l'analyse, l'expansion et le rendu se font entièrement dans le cœur Rust/WebAssembly intégré à la page, sans aucun téléversement.

[English](DETAIL.md) · [简体中文](DETAIL.zh-CN.md) · [繁體中文](DETAIL.zh-TW.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Deutsch](DETAIL.de.md) · Français · [العربية](DETAIL.ar.md)

## Interface

Cliquez sur **十六 CAD** dans la barre latérale pour ouvrir le panneau : la liste des dessins à gauche, la visionneuse à droite.

![Le panneau 十六 CAD, thème sombre](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

![Le panneau 十六 CAD, thème clair](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png)

La liste comporte trois groupes : **图纸** (Dessins ; le dessin d'exemple intégré), **我的图纸** (Mes dessins ; fichiers locaux sous `$DSH_HOME/shiliu-cad/files/`) et **最近** (Récents ; par date d'ouverture, 24 entrées au maximum). Le bas accueille le sélecteur d'apparence (auto / clair / sombre) et **打开本地文件** (Ouvrir un fichier local).

## Fonctionnalités

- Ouvre les DWG (conteneurs R2004 / R2010) et les ASCII DXF, en dessinant lignes, arcs, polylignes, remplissages, textes, instances de blocs, textes d'attribut et cotations (lignes de cote, flèches, libellés)
- Les couleurs proviennent des couleurs de calques du dessin ; le thème sombre/clair ne change que le fond
- La molette zoome autour du curseur, le glisser déplace la vue, un double-clic ajuste le dessin, deux doigts permettent le pincement
- `Alt`/`Option` plus deux clics mesure la distance et l'azimut ; `Esc` l'efface
- Cliquez sur un segment pour le mettre en évidence (Shift/Cmd en ajoute jusqu'à 64) ; `Esc` ou un clic dans le vide efface la sélection — la granularité de sélection est le segment
- Les grands dessins s'analysent dans un module worker tandis que la page reste interactive, et rien n'est redessiné tant que la vue est immobile
- Les présentations de l'espace papier peuvent être exportées en ligne de commande puis ouvertes (voir Limites)

## Mode d'emploi

1. Cliquez sur **十六 CAD** dans la barre latérale.
2. Choisissez un dessin (le dessin d'exemple intégré ou un fichier local) et le panneau l'ouvre dans la même page de vue que celle servie par le plugin ; vous pouvez aussi appuyer sur **打开本地文件** (Ouvrir un fichier local) ou déposer un `.dwg` / `.dxf` sur la visionneuse.

Les dessins se trouvent dans `$DSH_HOME/shiliu-cad/files/` ; un envoi unique est limité à 300 MB.

## Performances (dessins réels, Apple M5 / Metal, 1440×940)

| dessin | segments | textes | remplissages | image | pic du tas wasm |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Le décodage (environ 30 ms) se déroule entièrement dans le worker et le thread principal ne prend en charge que le téléversement GPU ; aucune longue tâche de plus de 54 ms ne s'exécute pendant l'ouverture d'un dessin.

## Limites

- La prise en charge DWG couvre actuellement les familles de conteneurs R2004 / R2010.
- Les entités image qui référencent des fichiers raster externes ne sont pas encore dessinées ; les SPLINE, 3DFACE, références externes (xrefs) et polices SHX du DXF ne sont pas non plus prises en charge.
- L'aperçu rend l'espace objet, avec les lignes de cote, les flèches et les libellés entièrement développés ; les présentations de l'espace papier peuvent être exportées avec `dwg-rs <file> --tocads <out> --paper` puis ouvertes — l'aperçu lui-même ne change pas de présentation.
- Une scène unique est bornée par l'espace d'adressage wasm32 ; un dessin de 5 M segments a été testé et fonctionne.

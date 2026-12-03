# 十六 CAD · dsh-shiliu-cad-preview

Ouvrez des dessins DWG / DXF directement dans DeepSeek Harness. L'analyse et le rendu s'exécutent dans la page, dans le cœur Rust/WebAssembly [`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) — les octets du dessin ne sont jamais téléversés et aucun serveur CAO n'intervient.

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · Français · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="Le panneau 十六 CAD en thème sombre" width="900">

Le panneau, la liste des dessins et la visionneuse partagent un même panneau latéral ; la capture ci-dessus montre le dessin d'exemple intégré en thème sombre.

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="Le panneau 十六 CAD en thème clair" width="900">

Le thème clair ne change que le fond — les couleurs proviennent toujours des calques du dessin lui-même.

## Installation

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

Vous pouvez aussi rechercher `dsh-shiliu-cad-preview` sous **Plugins**. `shiliu-cad-core` est installé comme dépendance (environ 10 MB une fois décompressé : un binaire wasm de 3.6 MB, le dessin d'exemple intégré de 6.2 MB et environ 180 KB de scripts).

## Utilisation

Cliquez sur **十六 CAD** dans la barre latérale et choisissez un dessin :

- Dessin d'exemple intégré : `AC-02-D_t8.dwg` (3.43 M segments, 1,902 textes, 2,261 remplissages)
- Fichiers locaux : `.dwg` / `.dxf` sous `$DSH_HOME/shiliu-cad/files/` ; vous pouvez aussi appuyer sur **打开本地文件** (Ouvrir un fichier local) dans le panneau ou déposer un fichier sur la visionneuse
- **最近** (Récents) : dessins triés par date de dernière ouverture (24 entrées au maximum)

Interaction : la molette zoome autour du curseur, le glisser déplace la vue, un double-clic ajuste le dessin, deux doigts permettent le pincement sur écran tactile ; `Alt`/`Option` plus deux clics mesure la distance et l'azimut, `Esc` efface. Le bas du panneau bascule entre **自动 / 浅色 / 深色** (auto / clair / sombre) ; auto suit l'apparence du système.

## Fonctionnalités

- DWG (conteneurs R2004 / R2010) et ASCII DXF : lignes, arcs, polylignes, remplissages, textes, instances de blocs, textes d'attribut, cotations, types de ligne (motifs de tirets) et épaisseurs de ligne
- Cliquez sur un segment pour le mettre en évidence (Shift/Cmd en ajoute jusqu'à 64) ; `Esc` ou un clic dans le vide efface la sélection
- Les couleurs proviennent des couleurs de calques du dessin ; le thème sombre/clair ne change que le fond
- L'ouverture d'un grand dessin s'analyse dans un module worker, tandis que le thread principal ne fait que téléverser et rendre
- Scène découpée en blocs (`.cads` v3) avec élimination par bloc : le déplacement et le zoom ne rastérisent jamais la page à nouveau, et rien n'est redessiné tant que la vue est immobile

## Performances (dessins réels, Apple M5 / Metal, 1440×940)

| dessin | segments | textes | remplissages | image | pic du tas wasm |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg (6.2 MB) | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg (1.3 MB) | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Le décodage d'un grand dessin (environ 30 ms) a lieu dans le worker ; le thread principal ne prend en charge que le téléversement GPU, si bien que le panneau reste interactif pendant l'ouverture.

## Limites

- La prise en charge DWG couvre les familles de conteneurs R2004 / R2010 ; les entités image qui référencent des fichiers raster externes, ainsi que les fenêtres de présentation de l'espace papier, ne sont pas encore dessinées.
- Les SPLINE, 3DFACE, références externes (xrefs), ELLIPSE autonomes et polices SHX du DXF ne sont pas encore pris en charge ; les remplissages de hachures sont dessinés analytiquement à 45°.

## Licence

MIT. Le composant cœur `shiliu-cad-core` est sous Apache-2.0.

# Image credits

The code of this project is MIT (see `LICENSE`). The images have their own licences, listed here.
Hotel Salnera is fictional. The facade is a real photograph; every room and shared space is a 3D recreation.

## 3D walkthroughs (own renders)

The frames in `assets/tour3d/` are **not photographs**. Each space is modelled, lit and filmed by Python scripts
that drive [Blender](https://www.blender.org), written with AI assistance (Claude Code) and directed by the
author. The frames are converted to WebP. The site labels every tour "3D rendering" ("Recreación 3D") on screen.

- **Reference photographs.** The spaces are recreated by looking at photographs of real hotels. Those
  photographs belong to their owners and are **not included** in this repository or in the site. No texture was
  taken from them, and no hotel name, logo or brand is reproduced.
- **Third-party assets.** Most of the geometry and many materials are made by code. The rest (some textures,
  plants, objects and skies) comes from [Poly Haven](https://polyhaven.com), published under
  [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain dedication). CC0 does not require
  credit; it is given here anyway. Among others:
  - Textures: [laminate_floor_02](https://polyhaven.com/a/laminate_floor_02),
    [oak_veneer_01](https://polyhaven.com/a/oak_veneer_01),
    [washed_grey_oak_veneer](https://polyhaven.com/a/washed_grey_oak_veneer),
    [old_stone_wall](https://polyhaven.com/a/old_stone_wall), [rough_linen](https://polyhaven.com/a/rough_linen).
  - Plants: [fern_02](https://polyhaven.com/a/fern_02), [island_tree_02](https://polyhaven.com/a/island_tree_02),
    [shrub_02](https://polyhaven.com/a/shrub_02), [shrub_04](https://polyhaven.com/a/shrub_04).

The full working list is kept with the Blender sources in `assets-src/3d/CREDITS-3d.md` (not published).

## Card pictures

`assets/img/thumb-*.jpg` are stills of the same renders.

## Facade photo (Wikimedia Commons, CC BY-SA 4.0)

- Files: `assets/img/facade.jpg` and `assets/img/facade-1920.jpg`, which is derived from it. `docs/screenshot.jpg`
  also shows it.
- Original: "Corallium Beach by Lopesan Hotels.jpg", https://commons.wikimedia.org/wiki/File:Corallium_Beach_by_Lopesan_Hotels.jpg
- Author: IsaiahRogers (own work, as stated on the file page)
- Licence: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Changes: the image was resized and cropped. These derived images remain under CC BY-SA 4.0; the code
  of the project is MIT.

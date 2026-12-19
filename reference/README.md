# Reference photographs

The 8-bit scenes are drawn by hand, but not from memory. This is where the
photographs they were drawn from live, one folder per scene, named for the
scene's id in `src/data/scenes.ts`:

| folder | scene | place | has a photo |
| --- | --- | --- | --- |
| `bund/` | The Bund | Shanghai | yes |
| `gugong/` | The Forbidden City | Beijing | yes |
| `tsinghua/` | Tsinghua Second Gate | Beijing | yes |
| `tianjin/` | Jiefang Bridge | Tianjin | yes |
| `shenzhen/` | Lianhua Hill Park | Shenzhen | yes |
| `victoria/` | Victoria Harbour | Hong Kong | yes |
| `tokyo/` | The Skyline | Tokyo | yes |
| `fuji/` | Mount Fuji | Yamanashi | yes |

All eight have one. `SOURCES.md` says where each came from and under what
licence — the record has to be kept somewhere git can see, because the images
themselves are not.

## Nothing in here is committed

This file is the only tracked thing in the folder. Everything else is ignored,
on purpose: the photographs are working material, and most of them belong to
whoever took them. This repo is public, so a photograph sitting in it is a
photograph being republished — which is not ours to do for an image we only
looked at.

The drawing is what ships. Once a scene is in the reel it owes its photograph
nothing but the shapes, and the shapes are already in `scenes.ts`.

## Photographs that could ship

Only a photograph that may be republished could ship with the site. In order
of least trouble, that is:

1. **One I took myself**, which is mine to license and could be committed
   with everything else.
2. **One under a free licence** — CC0, CC BY, or public domain. Wikimedia
   Commons has all eight of these places. The photographer and the licence
   would be credited next to wherever it is used, since CC BY is not satisfied
   by a filename.
3. **One that was bought**, under a stock licence that permits it; a
   watermarked preview never does.

Anything else stays here, unread by git, and the pixels are the deliverable.

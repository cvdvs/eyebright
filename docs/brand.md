# How Eyebright looks, and why

![The icon, the typeface, the bird, the egg, the colors and the four signs on one sheet](brand.png)

Everything here is drawn in code, one square at a time, so you can change any of it with a text editor.

## The idea

Eyebright is a meadow flower with a yellow spot that looks like an eye. In the old story a bird, the linnet, found it first and cleared her sight with it. So the flower is the icon, the linnet shows you around, and her egg is the subject of all ninety technique drawings. One subject for all of them means the only thing that changes from drawing to drawing is the technique.

The pixels have a job too. Squinting is an old painter's trick for seeing what carries a picture, and a squinted picture looks a lot like big blocks.

## The layout

Every page is one spread with three columns. Left says what it is, the middle shows it, right says how it works. It is the same for a library, a picture, a technique and a brief, so you learn it once.

## Colors

All of them are in [web/css/tokens.css](../web/css/tokens.css). Pale tints are for areas, the deep ones are for the part that does the work.

These are Meadow's, the first theme.

| | Pale | Deep | Means |
|---|---|---|---|
| Rose | `#f3c9c4` | `#cd6470` | Differentiate |
| Leaf | `#cbdba6` | `#6b8f4c` | Group |
| Sky | `#b9dde3` | `#3f88a2` | Sequence |
| Lilac | `#d9c8ec` | `#8967b6` | Infer |
| Yellow | `#f4d46c` | `#cf972b` | Chosen, and the main button |

Text is ink (`#26352f`) or dusk (`#495b51`) on paper (`#f5efe0`), sand, or one of the pale tints. Your pictures bring the rest of the color, so the frame around them stays quiet.

### Themes

![The first page in Meadow, Lime, Mallow and Flax](themes.png)

| | The page | What is chosen | The first library |
|---|---|---|---|
| Meadow | cream paper on mauve, green ink | butter yellow | lilac |
| Lime | the pale green of an old screen, bottle green ink | one neon | green |
| Mallow | pastel pink, plum ink | lemon | pink |
| Flax | pale blue, olive ink | apricot | blue |

The four questions keep their hue in every theme: rose, green, blue, purple. They only shift enough to stand out from the page around them. Each theme is named after a plant, and flax is the one the linnet is named after.

A theme is a copy of the list in `tokens.css` with other values and another name: `[data-theme='yours']`. Settings finds it there and draws its button in its own colors. `npm test` checks that no color is missing and that every text can be read.

## Typeface

Eyebright has its own, in two cuts. The capital E is an eye half closed, and E and M are round like the capitals in old herbals. It is used at 16, 32 and 48 pixels and nothing in between, so every square lands on whole pixels. The letters are drawn as text in [brand/type](../brand/type), and `build.py` turns them into fonts.

Settings has a plain mode for reading, with your computer's own face. Titles stay in pixels.

## Icons

![All the small icons with their names, and the twelve signs of the taxonomy](icons.png)

Small round objects: a dark outline, a light fill, a touch of shade, one color. Corners are cut two or three pixels. Actions like close, back and next are solid. They are 16 by 16 and drawn as text in [web/js/icons.js](../web/js/icons.js).

The twelve signs of the taxonomy are white on a small badge, in the color of their question. They are in [web/js/sprites.js](../web/js/sprites.js), next to the ninety drawings.

![All ninety technique drawings, in the colors of their questions](techniques.png)

## Pictures as windows

A library's window shows its newest pictures in four tones of the library's own color, mixed with ordered dots. Point at it and the real picture comes through.

## Motion

Things change in steps, like a sprite. Nothing fades in, floats or bounces.

## Words

Plain and short. The bird asks questions and never grades you. "None of these" is always an answer.

## Drawing it again

```bash
node brand/build.mjs            # the icon and the sheets on this page
node samples/build.mjs          # the sample library
python3 brand/type/build.py     # the typeface (needs fontTools)
```

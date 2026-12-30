// Draws the sample library: `node samples/build.mjs` writes the pictures and samples.json.
// Practice pictures come without a label. The app tells its own answer after yours.
import fs from 'node:fs';
import { png } from '../brand/png.mjs';
import * as a from './scenes-a.mjs';
import * as b from './scenes-b.mjs';
import * as c from './scenes-c.mjs';

const DARK = 'After dark', OUT = 'Out of doors', BEASTS = 'Animals';
const t = (id, carrier, confidence = 0.9) => ({ id, carrier, confidence });
const practice = (id, carrier) => ({ answer: { id, carrier } }), plain = (note) => ({ plain: note });
const look = (medium, angle, framing, lighting) => ({ medium, angle, framing, lighting });

const LIST = [
  ['one-window', a.litWindow, 'One window still lit', 'A block of flats at night, forty windows, and one of them lit. A cat sits on the sill.', ['night', 'windows', 'cat', 'blue'], DARK, [t('pop-out', 'the one lit window among thirty-nine dark ones')], look('illustration', 'eye-level', 'full', 'night')],
  ['the-gardener', a.giantFlower, 'The gardener', 'A dahlia as tall as a house. Somebody in blue waters it, and has brought a ladder.', ['flower', 'garden', 'pink'], OUT, [t('scale-disparity', 'the gardener, shorter than one leaf of the flower')], look('illustration', 'low', 'wide', 'soft')],
  ['night-train', b.nightTrain, 'Night train', 'A travel poster: a red train coming out of the mountains under a crescent moon.', ['poster', 'train', 'night', 'red'], DARK, [t('genre-quotation', 'the railway poster of the 1930s: big sky, proud engine, capitals underneath', 0.85)], look('graphic-design', 'low', 'layout', 'night')],
  ['cat-and-goldfish', a.catBowl, 'Cat and goldfish', 'A black cat on a table, one paw lifted, next to a goldfish in a bowl.', ['cat', 'fish', 'yellow'], BEASTS, practice('body-vector', 'the paw, stretched toward the bowl'), look('illustration', 'eye-level', 'medium', 'flat')],
  ['teapot-house', b.teapotHouse, 'Somebody lives in the teapot', 'A teapot with a door, two round windows and a tiled lid. Smoke comes out of the spout.', ['house', 'teapot', 'funny'], null, [t('fusion', 'the teapot that is also a house')], look('illustration', 'eye-level', 'full', 'soft')],
  ['candle-and-jug', a.candle, 'Candle and jug', 'A candle, a fig and a jug on a table in a dark room.', ['still life', 'candle', 'dark'], DARK, [t('chiaroscuro', "the jug, lit on the candle's side and lost in the dark on the other")], look('painting', 'eye-level', 'medium', 'low-key')],
  ['rain-on-the-square', c.umbrellas, 'Rain on the square', 'A paved square seen from above, in the rain, full of umbrellas.', ['rain', 'city', 'umbrella', 'gray'], null, practice('saturation-accent', 'the one red umbrella on a gray day'), look('illustration', 'overhead', 'all-over', 'flat')],
  ['who-ate-the-cake', c.lastCake, 'Who ate the cake', 'Two panels. A cake, and a dog looking at it. Then crumbs, and the dog asleep.', ['dog', 'cake', 'comic', 'funny'], BEASTS, [t('gutter-closure', 'the gap between the whole cake and the crumbs')], look('comic', 'eye-level', 'layout', 'flat')],
  ['road-to-the-tower', a.road, 'The road to the tower', 'A straight road runs through fields to a tower, with the sun going down behind it.', ['road', 'sunset', 'tower'], OUT, [t('leading-lines', 'the road, the furrows and the wires, all running to the tower')], look('illustration', 'eye-level', 'wide', 'golden-hour')],
  ['good-morning-radio', b.radio, 'Good morning', 'A green radio on a table, singing. Next to it, a cup of coffee.', ['radio', 'music', 'funny', 'green'], null, [t('anthropomorphism', 'the radio that looks at you and sings')], look('illustration', 'eye-level', 'medium', 'flat')],
  ['saint-of-small-birds', c.saint, 'Saint of small birds', 'A figure in a blue veil holding a linnet, on a gold ground.', ['icon', 'gold', 'bird', 'portrait'], null, [t('halo-framing', 'the gold disc behind the head')], look('painting', 'eye-level', 'medium', 'flat')],
  ['noodles', c.neon, 'Noodles', 'The sign of a noodle shop at night, in the rain.', ['night', 'sign', 'rain', 'pink'], DARK, practice('glow', 'the pink that leaks out of the letters into the dark'), look('illustration', 'eye-level', 'medium', 'neon')],
  ['garden-through-the-wall', a.arch, 'A garden through the wall', 'A thick terracotta wall with an arch in it. Behind the arch, a path, cypresses and an orange tree.', ['garden', 'arch', 'wall', 'warm'], OUT, [t('frame-within-frame', 'the arch, which holds the garden like a picture')], look('illustration', 'eye-level', 'medium', 'hard')],
  ['hop', c.hares, 'Hop', 'One hare, five times, from one side of the meadow to the other.', ['hare', 'meadow', 'green'], BEASTS, [t('temporal-synthesis', 'the same hare at five moments of one jump')], look('illustration', 'eye-level', 'wide', 'soft')],
  ['moon-over-nothing', a.moon, 'Moon over nothing', 'A small moon over a calm sea. Most of the picture is sky.', ['night', 'sea', 'moon', 'quiet'], DARK, [t('isolation-in-void', 'the small moon, alone in a sky with nothing else in it')], look('illustration', 'eye-level', 'wide', 'night')],
  ['somebody-was-just-here', c.armchair, 'Somebody was just here', 'An armchair under a lamp. An open book on the seat, slippers on the rug, a cup still steaming.', ['room', 'armchair', 'lamp', 'warm'], DARK, [t('implied-presence', 'the steam from the cup and the open book, with nobody in the chair')], look('illustration', 'eye-level', 'medium', 'lamplight')],
  ['one-is-looking', a.mushrooms, 'One of them is looking', 'Twenty-five toadstools in rows. One has an eye.', ['pattern', 'mushrooms', 'red'], null, [t('pattern-break', 'the one stem with an eye in it')], look('illustration', 'flat', 'all-over', 'flat')],
  ['too-big-for-the-picture', c.bigFish, 'Too big for the picture', 'An orange fish, larger than the frame it was given.', ['fish', 'orange', 'funny'], BEASTS, [t('frame-break', 'the tail, the fins and the head that cross the border')], look('print', 'flat', 'full', 'flat')],
  ['cut-paper', b.cutPaper, 'Cut paper', 'Sheets of colored paper with leaves, a sun and a star cut out and laid on top.', ['collage', 'leaves', 'bright'], null, [t('color-blocking', 'the five flat sheets of blue, yellow, pink, green and orange')], look('collage', 'flat', 'layout', 'flat')],
  ['on-the-swing', b.tree, 'Somebody on the swing', 'A big tree against the setting sun, and somebody on a swing.', ['tree', 'sunset', 'swing'], OUT, [t('silhouette', 'the tree and the swing, one dark shape against the sun')], look('illustration', 'eye-level', 'wide', 'backlit')],
  ['moth-no-12', b.moth, 'Moth no. 12', 'An orange moth with blue eyes on its wings, pinned in a box.', ['moth', 'orange', 'specimen'], BEASTS, practice('symmetry', 'the two halves, the same wing turned over'), look('drawing', 'overhead', 'full', 'flat')],
  ['two-colors', a.vase, 'Somebody or something', 'Two colors. A vase, or two people nose to nose.', ['two colors', 'face', 'vase'], null, [t('figure-ground-reversal', 'the gap between the two profiles, which is also a vase')], look('graphic-design', 'flat', 'full', 'flat')],
  ['they-all-turn', b.flock, 'They all turn at once', 'Starlings over the rooftops at the end of the day.', ['birds', 'evening', 'rooftops'], BEASTS, [t('common-fate', 'every bird leaning the same way')], look('illustration', 'low', 'wide', 'golden-hour')],
  ['where-it-is-buried', b.islandMap, 'Where it is buried', 'A map of an island: a boat, a dotted path past some palms, and a red cross.', ['map', 'island', 'sea'], null, [t('connection', 'the dotted line that ties the boat to the cross')], look('diagram', 'overhead', 'layout', 'flat')],
  ['six-hats', c.hats, 'Six hats', "Six hats in two rows: a bobble hat, a top hat, a beret, one with ears, a wizard's and a straw one.", ['hats', 'icons', 'set'], null, [t('similarity', 'one line, one size and the same few colors for all six')], look('illustration', 'flat', 'layout', 'flat')],
  ['mountains-early', b.ridges, 'Mountains, early', 'Mountains at daybreak, one behind the other, each a little paler. Pines in front.', ['mountains', 'blue', 'mist'], OUT, [t('depth-layering', 'the dark pines in front, then ridge after paler ridge'), t('tone-on-tone', 'one blue, from nearly black to nearly white', 0.7)], look('illustration', 'high', 'wide', 'soft')],
  ['three-pears', c.pears, 'Three pears', 'Three pears on a gray table.', ['still life', 'fruit', 'quiet'], null, plain('Three pears, evenly lit, one next to the other. Nothing in it does more of the work than the rest.'), look('painting', 'eye-level', 'medium', 'soft')]
];

const pictures = LIST.map(([name, draw, title, description, tags, collection, how, seen]) => {
  const pix = draw(), scale = Math.floor(640 / pix.w), file = `${name}.png`;
  fs.writeFileSync(new URL(file, import.meta.url), png(pix, { scale }));
  return { file, title, description, tags, collection, width: pix.w * scale, height: pix.h * scale, techniques: [], ...(Array.isArray(how) ? { techniques: how } : how), look: seen };
});

const brief = {
  brief: 'A poster for a small night market. People should feel that it is warm in there, even in January.',
  reading: 'One thing has to be noticed before anything else: the warmth. So this is about difference.',
  paths: [
    { technique: 'pop-out', operation: 'differentiate', domain: 'feature', why: 'One warm thing in a cold street says it without a word. The rest of the poster only has to stay dark and even.', refs: ['one-window.png'] },
    { technique: 'chiaroscuro', operation: 'differentiate', domain: 'feature', why: 'If the light comes from the stall itself, it finds hands, food and faces first, and leaves out everything we have no room for.', refs: ['candle-and-jug.png'] }
  ],
  considered: [{ technique: 'isolation-in-void', why_not: 'An empty sky is beautiful, and it says that nobody came.' }],
  outcome: 'A dark square, one stall lit from inside, and everybody turned toward it. The date sits where the light ends.'
};
fs.writeFileSync(new URL('samples.json', import.meta.url), `${JSON.stringify({ pictures, brief }, null, 1)}\n`);
console.log(`${pictures.length} pictures, ${pictures.filter((p) => p.techniques.length).length} labeled, ${pictures.filter((p) => p.answer).length} to practice on.`);

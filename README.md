![Eyebright. Save a picture. Find out how it works.](docs/header.png)

A home for the pictures you learn from. Save one, answer a few questions about it, and Eyebright shows you how it works: ninety techniques, each explained in plain words and drawn with the same egg. When a brief comes in, you can look up which of your own pictures already do what it needs.

![The sample library in Eyebright: collections and tags on the left, the pictures in the middle, and how they work on the right](docs/library.png)

It runs on your own computer, in your browser. There is no account, and nothing to install besides Node.

## Try it

1. Get [Node](https://nodejs.org), version 24 or newer.
2. [Download Eyebright](https://github.com/cvdvs/eyebright/archive/refs/heads/main.zip) and unzip it, or clone this repository.
3. Open a terminal in that folder and type:

```bash
npm start
```

On a Mac you get to the folder like this: open Terminal, type `cd` and a space, drag the folder into the window, press Enter.

Eyebright opens at http://localhost:4747. The first page offers a sample library, 27 small scenes to look around in. Four of them have no label yet, so you can try it yourself before you save anything.

Next time, double-click `start.command` on a Mac or `start.bat` on Windows. If your Mac says it can't check that file, allow it once in System Settings, under Privacy & Security. To close Eyebright, close the window it started in.

To see the samples without touching your own library, run `npm run demo`. It keeps them in a folder of their own.

**New to this?** Read [How we work with references](docs/how-we-work.md). It takes ten minutes and has four pictures to practice on.

## What it does

**It asks, you point.** You don't have to know ninety names. It asks what the picture made you do, then what it did that with, and a few techniques are left to choose from. At the end you name the thing that does the work. Not sure? Press `S` to squint. The picture turns into a few big blocks, and what is left is usually what carries it.

![A square full of gray umbrellas and one red one. Squinting leaves a red block, three answers lead to the technique, and its page opens](docs/label.gif)

**It explains the picture next to the picture.** On the left, what it is: notes, colors, tags, where it came from. On the right, how it works: why the technique does what it does, when to use it, when it fails, and what people confuse it with.

![One picture open: its details on the left, the technique that carries it on the right](docs/picture.png)

**The field guide fills up.** Every technique has a drawing, faint until a picture of yours uses it.

![The field guide: a drawing for each technique, grouped by the question it asks](docs/guide.png)

These are all ninety. Red asks what is different, green what belongs together, blue where to look next, and purple what it means beyond what you see.

![Ninety small drawings of the same speckled egg: lit from one side, repeated, pointed at, cracked, dressed up as a balloon](docs/techniques.png)

**It keeps the path of a brief.** What the brief asks people to do, the techniques you chose and why, your own pictures behind each one, and what you dropped.

![A brief for a night market, with two techniques, a reference for each, and the reasons](docs/brief.png)

**It takes pictures from anywhere.** Drop them on the page, paste them, choose a whole folder, or give it a link. Pinterest pins and most websites work. Videos too.

![The drawer for saving: drop a picture, choose files or a folder, paste a link, and say where it goes](docs/save.png)

**It fits a phone.** [Another device](#make-it-your-own) says how to open it there.

![Eyebright on four phones, each in another color: the libraries, one library, one picture with its technique, and the field guide](docs/phone.png)

**It comes in four colors.** Meadow, Lime, Mallow and Flax. Choose one in Settings.

![The first page in four themes: Meadow in lilac and green, Lime, Mallow in pink, and Flax in blue](docs/themes.png)

## With Claude

Settings gives you one line to paste, and then Claude can see your library. It can label pictures by the same rules as you, find the references that do what a brief needs, and say which one is behind each decision. Press `C` on a picture, a collection or a library to copy it for a chat.

A title, note or label you wrote yourself is never replaced, and a label you take off stays off.

## Your pictures stay yours

Everything is in one folder: `Eyebright`, in your home folder. The pictures are ordinary files and the rest is one SQLite database. To move to another computer, copy the folder.

Eyebright goes online in two cases: when you give it a link to save, and when you say yes to looking up posts on X, which goes through a free service called FxTwitter. When you ask Claude about your pictures, the ones it looks at go to Claude like anything else in that chat.

The app answers only to this computer, and other websites open in your browser can't read it or change anything in it.

## Make it your own

- **Colors:** all of them are in [web/css/tokens.css](web/css/tokens.css), and every panel, icon and drawing takes its color from there. Copy one of the four themes, give it a name and change the values. It shows up in Settings by itself, and `npm test` tells you if a text became hard to read.
- **The taxonomy:** put your own `taxonomy.json` in your Eyebright folder and the app uses that one. Start from [ours](taxonomy/taxonomy.json).
- **The drawings:** icons, techniques, samples and the typeface are all drawn in code. [docs/brand.md](docs/brand.md) says how they fit together.
- **Another folder or port:** `EYEBRIGHT_HOME="/path/to/folder" PORT=5757 npm start`
- **Another device:** the app listens on this computer only. If you pass it on through something like Tailscale Serve, name the address it will have: `EYEBRIGHT_HOSTS=my-mac.my-net.ts.net npm start`

## Where things are

```
server/      the web server, the database and the rules for saving and labeling
connector/   what Claude talks to (Model Context Protocol)
web/         the pages: plain HTML, CSS and JavaScript, no build step
taxonomy/    the ninety techniques
samples/     the sample library, and the code that draws it
brand/       the typeface and the icon
test/        npm test
```

## The name

Eyebright is a small meadow flower people once used for their eyes. In an old story it was a bird, the linnet, who found it first and cleared her own sight with it. She shows you around here, and every technique is drawn with her egg.

## License

The code, the drawings and the typeface are under the [MIT license](LICENSE).

The taxonomy is the [Visual Technique Taxonomy](https://github.com/cvdvs/visual-technique-taxonomy) v1.6 by GoodGlyph Studio, under [CC BY 4.0](taxonomy/LICENSE). You can use it and change it. Say where it comes from, and say if you changed it.

This is a personal project, shared as it is. It was made on a Mac, in Chrome, and every change is tested on Windows and Linux too. Only opening HEIC and TIFF pictures needs a Mac. Take it apart and make it yours.

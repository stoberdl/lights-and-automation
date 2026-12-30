# Lights and automation

A home dashboard I build with AI. It controls the lights, shows the weather, music and to-dos, and wears a new animated background every day.

![Snow station](daily/gallery/2026-12-30.webp)

See every day's background in the [gallery](GALLERY.md).

## What it does

- **Lights:** pick a theme such as candlelight or christmas, or type or say what you want in plain words. The commands go to [lightd](https://github.com/stoberdl/lightd), my light controller.
- **Daily scenes:** every morning Claude looks up what is special about the day, and the dashboard gets a matching scene. The newer ones are 3D scenes written in Python for Blender (`daily/anime/bl`), with day, dusk, night, rain and snow versions.
- **To-dos:** a list I can talk to. Claude works out what I meant, and every change has an undo (`todochat.py`).
- **Food log:** turns a photo of a meal into a food diary entry (`foodchat.py`, `foodlog.py`).

## How it is made

I decide what to build and what looks right, and Claude writes most of the code. The history here shows that back and forth, including the ideas that got rejected (`daily/scenes/_rejected`).

## Running it

Python 3.12 or newer, with no packages needed for the page itself:

```
python serve.py
```

Then open http://127.0.0.1:8790. The light controls need a running lightd and its token in `.lightd.env`. Private settings, logs and anything about my own home are kept out of this repo.

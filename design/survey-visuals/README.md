# Survey intro video and section images

Supplements `thesis/istrazivanje/google-forms/UPUTE.md`, which covers the form, header, theme and links.

## Intro video (English, 16:9, about 71 s)
File: `design/reels/0-anketa-uvod/out/final-16x9.mp4` (1920 × 1080). English narration, burned-in subtitles, music under the voice.
A brand story, not a demo: a Mars rover that planned its day by energy, energy levels, the name ionie, the invitation to the survey.
Script and sources: `design/reels/0-anketa-uvod/brief.md`.

Google Forms only embeds YouTube videos:
1. YouTube Studio → Upload video → `final-16x9.mp4`.
2. Title: "ionie: find when you glow". Visibility: **Unlisted**. "Not made for kids".
3. Subtitles → Add language: English → Upload file → `out/captions-en.srt` (the subtitles are already burned in; this is for search and accessibility).
4. In the form: **Add video** icon → paste the link.

Music: "Awesome Emotional Piano", Endersniper123, Freesound, CC0. Voice: Kokoro (local open-source model).

## Section images (1600 × 500)
In the form: at the start of each section → **Add image** → upload the PNG. Section titles are the Croatian titles shown in the survey.

| Section | File |
|---|---|
| 1. Kako planirate dan | `1-planiranje.png` |
| 2. Energija tijekom dana | `2-energija.png` |
| 3. Aplikacija ionie | `3-ionie.png` |
| 4. Kako do vas dolaze nove aplikacije | `4-kanali.png` |
| 5. O vama | `5-o-vama.png` |

The images carry no text; the form shows the section title. To change them: `node design/survey-visuals/build.mjs`, then export the PNGs from the browser (`index.html`).

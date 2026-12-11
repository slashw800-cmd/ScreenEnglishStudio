# Screen English Studio

A lightweight personal English-learning app. Open `index.html` directly in your browser — no local server or installation is required.

## Start learning
1. Extract the ZIP.
2. Keep the folder structure unchanged.
3. Double-click `index.html`.
4. Start from the Overview page. Choose a show/episode, browse vocabulary, practise expressions, or use the review cards.

## App features
- A home page with your shows, episodes and learning progress.
- Vocabulary cards with Chinese meaning, example sentence and source label (show + season/episode).
- Search across vocabulary and expressions.
- Mark vocabulary as learned or needing more practice.
- Review cards and episode-specific reading/speaking checklists.
- Workplace English examples and reusable sentence patterns.

Your progress is stored in this browser on this device using local storage. It is not written back into the lesson data file and is not synchronized to other devices.

## Add another episode or another show
The app reads all lesson content from `data/episodes.js`. Each episode has its own `series` field, so you can add Friends, The Office, or another show to the same library.

### Recommended method (append tool)
1. Copy `data/new_episode_template.json` and rename the copy, for example `data/friends_s01e03.json`.
2. Fill in the new episode information. Keep the field names and array formats consistent with the template.
3. Open a terminal in the app folder and run:

   ```bash
   python tools/add_episode.py data/friends_s01e03.json
   ```

4. Refresh the browser. The new episode will appear automatically.

For another show, change `series` to `The Office` (or the show name), and use a unique `id`, for example `office_us_s01e01`.

The append tool checks required fields and prevents duplicate episode IDs. It updates `data/episodes.js`; it does not change the app code. Keep a backup of `episodes.js` before large content updates.

### Content format
- `vocabulary`: `[word/phrase, Chinese meaning, example sentence]`
- `expressions`: `[expression, Chinese meaning, explanation, practical example]`
- `patterns`: `[sentence pattern, Chinese meaning, example]`
- `dialogue`: short episode excerpts with speaker, meaning and language focus
- `passage`: original practice paragraph and Chinese explanation
- `workplace`: `[situation, practical sentence, Chinese meaning]`

Use short dialogue excerpts only. Clearly distinguish original practice passages from dialogue taken from the show.


## Global episode filter and reading layout
- The episode selector in the top toolbar is shared across all sections.
- Selecting an episode filters the Overview library, Vocabulary, Expressions, Review Cards, Reading & Speaking, and Workplace English.
- Reading passage cards are centered and limited to a narrower reading width for easier reading.

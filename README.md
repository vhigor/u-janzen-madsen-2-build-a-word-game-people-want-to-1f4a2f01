# Word Loom

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vhigor/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vhigor/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun)

Weave a chain of words on a loom. Every word must start with the last letter
of the word before it **and** carry the glowing thread letter — and the
thread changes every 3 words, so the chain must keep bending to a new letter.

## How to play

- **Chain rule:** your word starts with the last letter of the previous word.
- **Thread rule:** your word must contain the glowing thread letter.
- **No repeats:** a woven word cannot be woven again.
- **Scoring:** longer words pay more, unbroken streaks add points, and a word
  carrying the thread twice earns +4.
- **Rounds:** reach 60, then 90, then 120 points before each 120-second
  timer ends.

Type a word and press Enter, or click the letter keys. Hint shows one valid
word for −5 points.

## Run it

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No install, no network.

Built for the make.fun bounty "Build a Word Game People Want to Play":
https://make.fun

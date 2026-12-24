# Evenfall
How to cut a rectangular cloth so it hangs evenly round a round table: a 3D cloth simulation, a narrated lesson and a cutting plan for your own sizes.

Plain files in `public/`, a small static server in `server/`. The spoken clips are made once from `public/js/script.js`, kept in the database, and served from there; the voice is AI-generated. The cloth solver is `public/js/cloth.js`, with its inner loop also in C (`solver/`).

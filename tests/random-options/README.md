# Random options of ZipWriter

Most of the bugs found in `ZipWriter` come from options used together. This script writes zip files with random options and checks the result. The seeds are the same on every run, so the options are the same too.

Run it with `npm run test-random-options`. It takes about 15 seconds and is part of `test-ci`.

## Checks

For each zip file:

- It is read with `strictness: "strict"` and `checkCrc32: true`. The content must be the same, without any warning.
- The entries returned by `ZipWriter#add()` must be the same as the ones returned by `ZipReader#getEntries()`.
- The ids, the comment, the internal attributes and the date passed as options must be stored.
- Each entry is copied with the `entry` option, with a random value of `passThrough` and other random options. The content and the metadata must be the same.
- The zip file is copied into another one with `ZipWriter#appendZip()`.
- 7-Zip, `unzip` and Python must accept it. The ones that are not installed are skipped. `unzip` and Python do not support AES. They must also reject a damaged zip file, otherwise the script fails.

## Files

- `generate.js`: creates the random options from a seed. Add the new options of `ZipWriter` here.
- `check.js`: writes, reads and copies the zip file. The comments explain the accepted differences.
- `check_zip.py`: reads the zip files with Python.
- `run.js`: runs the checks and the tools, and reports the problems with the smallest set of options that reproduces them.

## Options

Run `deno run -A tests/random-options/run.js` with:

- `--count=<number>`: number of zip files, 1500 by default. Use a higher number after a change in `ZipWriter`.
- `--seed=<number>`: writes the zip file of this seed in a temporary folder, and shows the options and the problems.
- `--library=<path>`: path of the `index.js` file to test, e.g. the one of an older version.

When the script finds a bug, add a test to `tests/all` as well: it runs in every runtime, and it says what was wrong.

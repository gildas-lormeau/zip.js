# Comparison with other zip readers

With `strictness: "strict"`, `ZipReader` must reject the zip files that other tools can read differently. This script looks for zip files that break this promise: it changes valid zip files at random, keeps the ones that strict mode accepts, and compares the entries with the ones listed by other readers.

Run it with `npm run test-other-readers`. It takes about 20 seconds and is part of `test-ci`.

## Readers

- `read_zip.py`: the `zipfile` module of Python.
- `ReadZip.java`: `java.util.zip.ZipFile`.
- `bsdtar`: the command installed with macOS and libarchive. The names of the entries, then the contents of all the entries put together, are compared.
- `unzip`: Info-ZIP. Only the contents of all the entries put together are compared. It uses the sizes of the local headers, unlike Python and Java.

The readers that are not installed are skipped, and the script fails when none is installed. A reader that rejects a zip file does not count as a difference.

## Files

- `build.js`: builds zip files from a model of their records, in which any field can be wrong.
- `mutate.js`: applies random changes to the model. Half of the zip files also hold a second archive, with records pointing to it in various places. Random changes alone almost never build a second archive that another reader can find.
- `run.js`: runs the readers and compares the results. `KNOWN_DIFFERENCES` lists the accepted differences.

The seeds are the same on every run, so the zip files are the same too.

## Options

Run `deno run -A tests/other-readers/run.js` with:

- `--count=<number>`: number of zip files, 30000 by default. Use a higher number after a change in the way `ZipReader` finds or checks the records.
- `--seed=<number>`: writes the zip file of this seed in a temporary folder, and shows how zip.js reads it.
- `--library=<path>`: path of the `index.js` file to test, e.g. the one of an older version.

## Other source of zip files

[ZipDiff](https://github.com/ouuan/ZipDiff) builds zip files that 50 readers were found to read differently. They were compared with strict mode on 2027-01-01, along with files of its random generator.

## When it fails

Write the zip file with `--seed`, and find out why the reader lists other entries. If the structure of the zip file is ambiguous, strict mode must reject it: fix `lib/core/zip-reader.js` and add the case to `tests/all/test-strictness-other-readers.js`, which runs in every runtime and does not need other readers. Otherwise, add the difference to `KNOWN_DIFFERENCES` with the reason.

The line of each reader ends with a control: the number of differences found in zip files that strict mode rejects. The script fails when it is 0, because finding no difference in the other zip files would not prove anything in this case.

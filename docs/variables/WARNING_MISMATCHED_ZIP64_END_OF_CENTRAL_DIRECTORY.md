[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY

# Variable: WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY

> `const` **WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY**: `string`

Warning reason: the end of central directory record and its Zip64 counterpart disagree on a field stored in
both, or the Zip64 locator points to a record which is not the one that precedes it (see
[ZipReader#warnings](../classes/ZipReader.md#warnings)); the reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

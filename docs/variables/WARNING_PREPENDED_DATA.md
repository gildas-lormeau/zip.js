[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_PREPENDED\_DATA

# Variable: WARNING\_PREPENDED\_DATA

> `const` **WARNING\_PREPENDED\_DATA**: `string`

Warning reason: data is prepended before the zip file (see [ZipReader#warnings](../classes/ZipReader.md#warnings)); the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`. A first entry at offset four can follow
a split marker, so the offset alone does not trigger a warning.

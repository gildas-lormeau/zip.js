[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_DIRECTORY\_WITH\_DATA

# Variable: WARNING\_DIRECTORY\_WITH\_DATA

> `const` **WARNING\_DIRECTORY\_WITH\_DATA**: `string`

Warning reason: the external attributes of an entry declare a directory, but its name does not end with `/` and
it holds data (see [ZipReader#warnings](../classes/ZipReader.md#warnings)), so another reader may extract it as a file; the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_TRUNCATED\_COMMENT

# Variable: WARNING\_TRUNCATED\_COMMENT

> `const` **WARNING\_TRUNCATED\_COMMENT**: `string`

Warning reason: the comment of the zip file is declared longer than the data left in the file (see
[ZipReader#warnings](../classes/ZipReader.md#warnings)), so another reader may reject the zip file or look for its end elsewhere; the
reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_UNICODE\_PATH

# Variable: WARNING\_MISMATCHED\_UNICODE\_PATH

> `const` **WARNING\_MISMATCHED\_UNICODE\_PATH**: `string`

Warning reason: the filename of an entry is flagged as UTF-8 and its Unicode Path extra field holds another
name (see [ZipReader#warnings](../classes/ZipReader.md#warnings)). The field is ignored, but another reader may use it; the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

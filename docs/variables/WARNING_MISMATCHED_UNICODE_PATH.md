[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_UNICODE\_PATH

# Variable: WARNING\_MISMATCHED\_UNICODE\_PATH

> `const` **WARNING\_MISMATCHED\_UNICODE\_PATH**: `string`

Warning reason: an entry has a Unicode Path extra field holding another name than the one that is read, either
because the filename is flagged as UTF-8, there are several fields, or its version is unknown (see
[ZipReader#warnings](../classes/ZipReader.md#warnings)). The field is ignored, but another reader may use it; the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY

# Variable: WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY

> `const` **WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY**: `string`

Warning reason: the end of central directory record and its Zip64 counterpart disagree on a field stored in
both, the Zip64 locator does not point to the record that precedes it, or another Zip64 record is hidden in the
central directory, in the Zip64 extensible data or in the comment (see [ZipReader#warnings](../classes/ZipReader.md#warnings)); the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

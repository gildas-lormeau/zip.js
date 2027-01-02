[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_DISK\_NUMBERS

# Variable: WARNING\_MISMATCHED\_DISK\_NUMBERS

> `const` **WARNING\_MISMATCHED\_DISK\_NUMBERS**: `string`

Warning reason: the disk numbers or the number of entries on the disk, stored in the end of central directory
records, describe a split zip file while the zip file is not split, or the central directory or an entry starts on
a disk that follows the last one (see [ZipReader#warnings](../classes/ZipReader.md#warnings)). Another reader may reject the zip file or ignore its
central directory; the reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under `strictness: "strict"`

[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MULTIPLE\_END\_OF\_CENTRAL\_DIRECTORY

# Variable: WARNING\_MULTIPLE\_END\_OF\_CENTRAL\_DIRECTORY

> `const` **WARNING\_MULTIPLE\_END\_OF\_CENTRAL\_DIRECTORY**: `string`

Warning reason: more than one end of central directory record reaches the end of the file, so another reader
may select a different one and list different entries; the reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) under
`strictness: "strict"` and `"balanced"`. `"tolerant"` reads the last record and reports the stale one as
[WARNING\_TRAILING\_CENTRAL\_DIRECTORY\_DATA](WARNING_TRAILING_CENTRAL_DIRECTORY_DATA.md).

## Remarks

It is also the reason when the comment of the zip file holds a record that points to no central directory, e.g.
the one of an empty archive, which other readers may select: `"strict"` rejects the zip file, whereas
`"balanced"` and `"tolerant"` read it and deposit the warning (see [ZipReader#warnings](../classes/ZipReader.md#warnings)).

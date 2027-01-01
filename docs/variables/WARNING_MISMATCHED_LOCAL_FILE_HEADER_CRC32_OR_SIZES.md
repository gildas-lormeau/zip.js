[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_CRC32\_OR\_SIZES

# Variable: WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_CRC32\_OR\_SIZES

> `const` **WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_CRC32\_OR\_SIZES**: `string`

Warning reason: the crc32 or the sizes of the local file header, or of the data descriptor when it is read
(see [ZipReaderOptions#checkOverlappingEntry](../interfaces/ZipReaderOptions.md#checkoverlappingentry)), contradict the central directory
(see [EntryMetaData#warnings](../interfaces/EntryMetaData.md#warnings)); the reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) when
[ZipReaderOptions#checkLocalDirectory](../interfaces/ZipReaderOptions.md#checklocaldirectory) is enabled

## Remarks

Two cases are rejected only when [ZipReaderOptions#strictness](../interfaces/ZipReaderOptions.md#strictness) is `"strict"`, and are reported as
warnings otherwise: all these values are 0 in the local file header of an entry without a data descriptor, or one of
them is neither 0, nor `0xFFFFFFFF`, nor the value of the central directory in the local file header of an entry with
a data descriptor.

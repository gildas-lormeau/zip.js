[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISSING\_ENCRYPTION\_HEADER

# Variable: WARNING\_MISSING\_ENCRYPTION\_HEADER

> `const` **WARNING\_MISSING\_ENCRYPTION\_HEADER**: `string`

Warning reason: the entry is encrypted but holds no data at all, not even the encryption header stored for an
empty file, so the password cannot be verified and the entry is read as an empty file with any password
(see [EntryMetaData#warnings](../interfaces/EntryMetaData.md#warnings)); the reason of [ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) when
[ZipReaderOptions#strictness](../interfaces/ZipReaderOptions.md#strictness) is `"strict"`

## Remarks

zip.js wrote the empty encrypted entries stored without compression this way before the version 2.28.0.

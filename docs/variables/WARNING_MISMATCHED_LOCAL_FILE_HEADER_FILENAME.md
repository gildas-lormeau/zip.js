[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_FILENAME

# Variable: WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_FILENAME

> `const` **WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_FILENAME**: `string`

Warning reason: the filename of the local file header, or its Unicode Path extra field, contradicts the central
directory; the reason of
[ERR\_AMBIGUOUS\_ARCHIVE](ERR_AMBIGUOUS_ARCHIVE.md) when [ZipReaderOptions#checkLocalDirectory](../interfaces/ZipReaderOptions.md#checklocaldirectory) is enabled, and deposited on
[EntryMetaData#warnings](../interfaces/EntryMetaData.md#warnings) when [ZipReaderOptions#checkLocalFilename](../interfaces/ZipReaderOptions.md#checklocalfilename) is enabled while
[ZipReaderOptions#checkLocalDirectory](../interfaces/ZipReaderOptions.md#checklocaldirectory) is disabled

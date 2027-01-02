[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_UNSAFE\_FILENAME

# Variable: ERR\_UNSAFE\_FILENAME

> `const` **ERR\_UNSAFE\_FILENAME**: `string`

Unsafe filename error

## Remarks

Thrown when reading an archive containing an entry whose filename is rejected by
[GetEntriesOptions#filenameValidation](../interfaces/GetEntriesOptions.md#filenamevalidation). The `{@link ZipDirectoryEntry}#add*()` methods,
[ZipEntry#rename](../classes/ZipEntry.md#rename) and [ZipFS#move](../classes/ZipFS.md#move) throw it when the name has no component other than
`"."` and empty strings, or starts at the root with a drive letter followed by a colon or with a
backslash. Adding or renaming an entry also rejects a `".."` component. Moving an entry preserves
such a component accepted by a tolerant import. The `{@link ZipDirectoryEntry}#import*()` methods
also reject files whose names contain only slashes and `"."` components or are empty.
The thrown error carries the offending name in its `filename` property.

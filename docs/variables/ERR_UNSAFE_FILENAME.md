[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_UNSAFE\_FILENAME

# Variable: ERR\_UNSAFE\_FILENAME

> `const` **ERR\_UNSAFE\_FILENAME**: `string`

Unsafe filename error

## Remarks

Thrown when reading an archive containing an entry whose filename is rejected by
[GetEntriesOptions#filenameValidation](../interfaces/GetEntriesOptions.md#filenamevalidation), and by the `{@link ZipDirectoryEntry}#add*()` methods and
[ZipEntry#rename](../classes/ZipEntry.md#rename) when the name holds a `".."` component, and by them and [ZipFS#move](../classes/ZipFS.md#move)
when a name placed at the root starts with a letter followed by a colon or with a backslash. The
`{@link ZipDirectoryEntry}#import*()` methods also throw it when the name of a file holds nothing but dots standing
for the current directory and slashes, or is empty. The thrown error carries the offending name in its `filename`
property.

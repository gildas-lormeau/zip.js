[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_INVALID\_DIRECTORY\_ATTRIBUTES

# Variable: ERR\_INVALID\_DIRECTORY\_ATTRIBUTES

> `const` **ERR\_INVALID\_DIRECTORY\_ATTRIBUTES**: `string`

Invalid directory attributes error (thrown when [ZipWriterConstructorOptions#externalFileAttributes](../interfaces/ZipWriterConstructorOptions.md#externalfileattributes),
[ZipWriterConstructorOptions#unixMode](../interfaces/ZipWriterConstructorOptions.md#unixmode), [ZipWriterConstructorOptions#msdosAttributes](../interfaces/ZipWriterConstructorOptions.md#msdosattributes) or
[ZipWriterConstructorOptions#msdosAttributesRaw](../interfaces/ZipWriterConstructorOptions.md#msdosattributesraw) describe a directory while a reader is passed to
[ZipWriter#add](../classes/ZipWriter.md#add) and the entry is not a directory: the entry would be read back as a directory)

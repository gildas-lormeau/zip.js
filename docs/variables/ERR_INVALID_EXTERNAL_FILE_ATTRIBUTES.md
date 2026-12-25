[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_INVALID\_EXTERNAL\_FILE\_ATTRIBUTES

# Variable: ERR\_INVALID\_EXTERNAL\_FILE\_ATTRIBUTES

> `const` **ERR\_INVALID\_EXTERNAL\_FILE\_ATTRIBUTES**: `string`

Invalid externalFileAttributes error (thrown when the `externalFileAttributes` option is not a 32-bit integer; a
negative value, e.g. `0o100644 << 16`, is read as the unsigned integer with the same bits)

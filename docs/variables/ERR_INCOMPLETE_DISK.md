[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_INCOMPLETE\_DISK

# Variable: ERR\_INCOMPLETE\_DISK

> `const` **ERR\_INCOMPLETE\_DISK**: `string`

Incomplete disk error

## Remarks

Thrown by [SplitDataReader](../classes/SplitDataReader.md) when the data of a disk is shorter than its size, or when its size has
changed since the reader was initialized, e.g. because the download of a volume was truncated.

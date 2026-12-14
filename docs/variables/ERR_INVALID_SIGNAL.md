[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_INVALID\_SIGNAL

# Variable: ERR\_INVALID\_SIGNAL

> `const` **ERR\_INVALID\_SIGNAL**: `string`

Invalid signal error

## Remarks

Thrown when the `signal` option is not an `AbortSignal`. The check accepts signals from other realms
by checking for `addEventListener()` and a boolean `aborted` property. A signal that has not yet
been aborted must also expose `removeEventListener()` so listeners can be released.

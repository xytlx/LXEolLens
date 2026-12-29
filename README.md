# LXEolLens

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


Inspect line endings across local text files and download normalized copies.

[**Download LXEolLens.html**](https://github.com/xytlx/LXEolLens/releases/latest/download/LXEolLens.html) · [All downloads](https://github.com/xytlx/LXEolLens/releases/latest) · [Chinese guide](README.zh-CN.md)

![English workspace with the built-in example](docs/preview.png)

## Open version 0.1.1

Save **LXEolLens.html** and double-click it to open in a desktop browser. If a text editor opens, choose **Open with** and select Edge or Chrome. The page works offline with no installer or server. The optional **LXEolLens-Source.zip** contains the same page, license, documentation and tests. **SHA256SUMS.txt** lists both file digests.

1. Explore the included samples. Click **Add files** or drop files anywhere to replace the samples. Add more batches to compare files from different folders.
2. Choose **Mixed only** to find files with more than one ending. Click a filename and select **CRLF**, **LF**, **CR** or **None** to see the original line numbers. The map above the table supports clicks, arrow keys, Home and End.
3. Check the files to save, pick **Copy format**, then **Preview copies**. Review the names and changes. Press Esc to cancel or download to a new location. One copy downloads directly, multiple copies arrive in a single ZIP. The browser controls the save location.

The highlighted filename controls inspection. Checkboxes control export, including checked files hidden by a filter. **Clear** removes the list from view. **Undo** restores it until the next import or sample load. Close or reload the tab to discard all in-memory work. To discard an export, remove its downloaded copy.

### What changes

- CRLF is common on Windows, LF on Unix and macOS, CR on older Macs. Only existing CRLF, LF or CR sequences are replaced. Other bytes, including any UTF-8 byte order mark, are preserved. An unterminated final line stays unterminated.
- Check the text and the target. A line break inside a quoted field or literal also counts. The tool does not interpret file formats or project conventions.
- Output is flat. Names include the chosen format, for example `notes.lf.txt`. Long or unsafe names are shortened or cleaned, and duplicates receive numbers. Unrecognized or executable extensions get a text suffix. Inspect the proposed names before downloading. Folder structure, timestamps and permissions are not copied.

### Scope and privacy

- Known UTF-8 plain text, including ASCII. Suspected binaries, unsupported encodings, empty files and BOM-only files are excluded. A valid UTF-8 byte stream alone cannot prove the original encoding or content type. The conservative checks may reject valid text with unusual controls or binary metadata. Use known text files.
- At most 200 files per list, 8 MiB per file and 32 MiB of accepted input. Choose files directly. Folders are not traversed. Long line previews stop at 512 bytes, with an ellipsis when shortened. The map samples files above 120 lines. Counts, filters and downloads use all bytes.
- The page makes no network requests. Only the language preference is saved locally when the browser permits it. New or invalid preferences start in English. Select **Simplified Chinese** to switch without losing work. Browser dialogs use browser settings.

## Verification and licensing

Windows desktop Edge and Chrome were tested. macOS is unverified. See [test instructions](docs/testing.md), [rights and dependencies](RIGHTS.md) and the [MIT license](LICENSE).

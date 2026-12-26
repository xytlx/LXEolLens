# Testing LXEolLens 0.1.0

## Reproduce

No build is needed. From the source directory, run the following with Node.js 24. The second command also requires Playwright resolvable by Node and installed desktop Edge and Chrome browsers.

```sh
node --test tests/core.cjs
node tests/browser.cjs LXEolLens.html msedge chrome
```

The core tests execute the embedded scanner and ZIP code from the page. Set `EOL_PAGE` to the path of another trusted build to exercise its core. The browser test accepts that file as its first argument. Both commands use generated fixtures. The browser suite can optionally save synthetic screenshots and downloads in an existing directory specified by `EOL_EVIDENCE`.

## What to check

| Requirement | Check | Expected |
| --- | --- | --- |
| Byte scanning | Empty and BOM-only files, blank lines, CRLF, bare LF and CR, multibyte text and a missing final break | Original line numbers and counts match. No invented final line |
| Rejection | Invalid UTF-8, UTF-7 signature, declared incompatible charset, binary signatures, NUL and controls | No selectable or exportable copy |
| Copy fidelity | Compare three targets for all 729 six-character combinations of CR, LF and x, plus Unicode and BOM cases | Byte-for-byte equality with an independent replacement on known text |
| Inspection | Import 50 generated files, filter mixed, filter CRLF in each result | Exactly 25 files with the expected line numbers |
| Export | Preview, cancel and reopen. Download one file, then two same-name files and a filtered batch | Unique names, correct data, stored ZIP entries and known CRC fixture |
| Language | Chinese browser locale, new context, reload after explicit switch, invalid value and blocked storage | English start and fallback, choice retained when available, no change to file content, target or selection |
| Recovery | Add more files, drop a file, clear and undo. Use Escape, Enter, Tab, Home and End | Work remains recoverable, keyboard reaches the map, inspector and download controls |
| Layout | 1440×900, 1280×720, 1024×768 and 720×450 desktop viewports, long Chinese name, long line, reduced motion | Page fits horizontally and the primary action fits at 1280×720 |

## Additional local checks

For a disk-backed trial, use a clean folder with 50 numbered UTF-8 texts, numbered 0 through 49. For each index `i`, start with `i + 1` copies of `x\n`. Append `北\rb\r\n` for even indices and `北\nb\n` for odd ones. End with a moon emoji and a final LF except on multiples of five. Add a BOM on multiples of three. Hash the originals before opening. Expect 25 mixed files, ten missing final breaks and CR and CRLF at lines `i + 2` and `i + 3` in each mixed file. Export all as CR in one ZIP. Check each extracted file against the expected normalized bytes and compare the original hashes.

Check import failures and size limits using synthetic files. A file over 8 MiB is skipped. Of five 8 MiB texts, four fit. The list stops at 200 files. For a file of one million LF bytes, pressing End on the map should reach line 1,000,000.

## Environment

The local verification used Windows 11, Edge 159.0.4402.78 and Chrome 158.0.8127.108 with Playwright 1.62.1 in offline contexts, Node.js 24.22.3, and a direct file URL. Tests included desktop viewport reduction and CSS zoom at 125%, 150% and 200%. Browser menus, assistive technology and macOS were not tested. The checks are automated and do not constitute a study with human participants.

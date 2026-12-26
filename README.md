# LXEolLens

Inspect line endings across local text files and download normalized copies.

批量检查本地文本文件的换行符，预览差异后另存副本。

## Open version 0.1.0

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
- The page makes no network requests. Only the language preference is saved locally when the browser permits it. New or invalid preferences start in English. Select **简体中文** to switch without losing work. Browser dialogs use browser settings.

## 中文使用说明

下载 **LXEolLens.html**，双击即可离线运行。如果默认用编辑器打开，请右键选择“打开方式”，使用 Edge 或 Chrome。无需安装或启动服务器。**LXEolLens-Source.zip** 是可选源码包，**SHA256SUMS.txt** 用于核对两个下载文件。

1. 首次打开为英文，右上角点 **简体中文**。先试用示例，再点 **添加文件** 或拖入文件。首次导入会替换示例，之后可从其他文件夹追加。
2. 筛选 **仅混用**。点击文件名，再点击 CRLF、LF、CR 或“无换行”查看原行号。点击分布图或用方向键、Home、End 定位。Windows 常用 CRLF，Unix 与 macOS 常用 LF，旧版 Mac 使用 CR。
3. 勾选要另存的文件，选好 **副本换行符**，点击 **预览副本**。筛选隐藏的已选文件也会导出。按 Esc 可取消。确认后另选位置保存，单份直接下载，多份生成一个 ZIP。保存位置由浏览器控制。

只替换已有换行符，保留正文原始字节、UTF-8 BOM 和缺少末尾换行的状态。引号内的换行也会处理。副本平铺保存，不保留目录、时间和权限。长名称会缩短，不安全字符会替换，同名会加序号，部分扩展名会追加 .txt。请核对预览并保留原件。

只处理已知 UTF-8 纯文本，含 ASCII。疑似二进制、不支持的编码、空文件和仅含 BOM 的文件会跳过。字节合法不能证明原始编码，特殊控制字符或文件类型也可能导致文本被跳过。最多 200 个文件，单个 8 MiB，接收总量 32 MiB。不递归扫描文件夹。单行预览超过 512 字节会缩略，超过 120 行时分布图抽样。统计、筛选和导出仍使用全部字节。

程序不联网。浏览器允许时只保存手动选择的语言，偏好无效时回退英文。切换语言会保留工作状态。“清空”后可在下次导入或载入示例前撤回。刷新或关闭页面会丢弃内存中的内容。下载的副本需要自行删除。

## Verification and licensing

Windows desktop Edge and Chrome were tested. macOS is unverified. See [test instructions](docs/testing.md), [rights and dependencies](RIGHTS.md) and the [MIT license](LICENSE).

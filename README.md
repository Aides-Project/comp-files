# Files

## Overview

Files helps you find duplicate reports, review proposed names and organize
selected files on the Mac that hosts your Aides workspace. You can work in
the Files view or ask a local Chat model to prepare a plan. You review the
source and destination before any changes.

## Features

- Filter and sort files, preview one file, compare text or verify a byte match.
- Preview conflicts before copying, moving, renaming or creating a folder.
  Review changes individually, in pairs or in batches of up to 32.
- Save one selected file on the Mac running the view. The original stays
  on the host.
- Pin a single file to see its name, size and media type in a widget.
- Check each result in an approval receipt after an interruption.

## Getting started

1. Install **Files** from the signed official catalog in Aides and add it to
   an Area. Keep a separate backup before reorganizing files.
2. Enable **Selected files on the workspace host** (formerly **Selected files**). Choose a file or folder on the workspace host
   and allow listing. A single file selection gives no access to its siblings.
3. Bind the **Files** view to the connection and open it. Grant read access
   to preview a file. To use Chat, bind **Organize selected files** to the
   same connection and select the Skill in that Area.

The table filters and sorts the current 50 items. Increase the offset by 50
and reload to see the next page. With a folder grant, use **Check host and
folders** to verify the host and folder names. **Inspect skipped hard links**
lists up to 50 excluded names at a time. Use the next offset from the folder
check if more remain.

## Examples

### Check for duplicates

Try “Check the selected reports for duplicate content and show the evidence.”
In the view, open **Check duplicates or rename a batch**, select 2–32 files
and choose **Check for duplicates**.

Equal sizes identify candidates. The host hashes whole groups of the same
size within a 256 MiB budget per call. Only files in the same verified group
in one response matched byte for byte. A `limit` result leaves that group
unresolved. Symbolic links, hard links and subfolders are excluded. A missing
entry tells you nothing about whether a file is unique.

### Rename in order

Try “Prefix my selected text files with Week-, number them from 007 and show
conflicts before renaming.” In the batch controls, select files in order,
enter `Week-` as the prefix and start at 7. The first names would be
`Week-007.txt` and `Week-008.txt`. Start at zero to keep the original stems.
Values from 1 to 9999 use at least three digits. Extensions stay intact.
The prefix and suffix together can use up to 180 UTF-8 bytes.

Preview every row. Case-insensitive collisions and swaps block moves. Edit
the rule or selection and preview again until all rows are ready. Other
actions and form edits clear the preview. Check both paths in the approval
before accepting the exact names. For individual names or copies, use the
single-file or paired controls. If one row conflicts, preview the ready
subset separately. A batch accepts 1–32 rows and up to 256 MiB of copies.
Across volumes, make a separate copy and keep the original.

### Save a copy or pin a file

- Choose one **Source file**, click **Save a copy on this Mac…** and choose
  an unused destination in the native save dialog. This uses the workspace
  connection and saves directly to the destination you pick. If the dialog is unavailable,
  check both Aides versions and the source grants. After an interruption,
  check the destination and reconnect before selecting the source again.
- For a widget, create a separate **Pinned file metadata** connection. Use
  **Choose file**, allow only **List files** and bind **Pinned file** to it.
  Re-select a changed file and save the widget again. Replace older folder
  pins with individual files. Even a folder with just one file is ineligible.

### Check an interrupted change

Open **Check a receipt after an interruption** and enter the approval UUID
on the same device, entry and connection. Only `ok` confirms a successful
row. For an unknown or partial result, check both folders before proposing
anything else. Never replay the whole batch automatically. Reopen a changed
selection after a conflict, host restart or reconnection.

## Requirements

The signed Files 1.2.0 release requires Aides 0.8.0 or later with host file v1. Chat organization
requires a local model. No separate service account is required. Leave an
incompatible build disabled and use the last compatible version offered by
the signed catalog.

## Permissions

- **List** allows metadata and folder diagnostics. **Read** allows hashes,
  byte comparisons, previews and copies. File contents never load
  automatically. The widget receives no path, handle, digest or content.
- Select an output folder separately and grant creation to make folders or
  copies. Moving requires source move permission. To rename in place, choose
  the same folder for both roles. Files never requests overwrite or deletion.
- **Transfer** is optional. Saving to the viewing Mac requires list, read
  and transfer on the host. Only the view can request that transfer.
  Files runs no commands or background transfers.

Disable the Area or revoke the connection to stop access. Bind again after a
scope change. Files has no component database to migrate. Removing Files
leaves originals and saved copies where they are and preserves approved
changes. Revoking access also leaves saved copies in place.

## Development

### Pinned file widget (unreleased)

In **Edit widgets**, choose **Pinned file**. The small preview shows a
sample filename and size. Medium (the default) and large also show the
media type. Previewing never reads a file. On the dashboard, the widget
uses the separate listing grant for one file on the workspace host.

在「编辑小组件」中选择「置顶文件」。小号预览显示示例文件名和大小，
默认的中号和大号还会显示媒体类型。预览不会读取文件。仪表盘上的小组件
仅通过单独的列举授权显示工作区主机上所选单个文件的信息。

### Chat previews in Files 1.4.0

The current source uses `component/connectors/` and requires Aides 0.8.6 or later with file v1,
Apple v1 and chatSummary v1. In a local Chat, select **Organize selected
files** and ask “Preview moving Agenda.txt to Week-001.txt and Minutes.txt
to Week-002.txt. Stop before making changes.” Check each original filename,
proposed name and status against its row. A folder creation has no original
file. A missing source never establishes a match.

To compare two selected files, ask “Compare Agenda.txt and Minutes.txt byte
by byte.” The result shows whether their bytes match. For line differences
open **Files** and choose **Show text changes** with separate read access.
The temporary tables use only an authorized result from the current turn
on the initiating device. They contain no paths, handles or file contents.
Open **Files** through the same connection to review changes. Recheck the
selection after an edit, conflict, revocation or expiry. Changes still
require explicit approval. Device operations stay in **File locations**.

### File locations preview

The 1.3.0 development milestone introduced **File locations** and required Aides 0.8.1
with host file v1 and Apple v1. Review the new capabilities before upgrading.
A host selection or widget pin grants no device access. Use an isolated
debug host to test the following workflow.

In an Area, choose **Files on a Mac**, select the Mac and grant **Browse**. On that Mac pick one file or folder, then bind **File locations** to the new connection. Add a separate connection for each root. Choose local files, iCloud Drive, a mounted volume or a synced folder on that Mac. A synced folder and a cloud API connection have separate permissions. Aides never asks for an Apple Account password.

Open **File locations** or the **Locations** tab in **Files**. Choose a source by device or service, account and root. Only sources connected to this Area and allowed for the current project are available. OneDrive, WebDAV and Google Drive require their own components and grants. The native browser shows permitted actions for the current item. Search covers the current folder. Open a folder to go deeper. A partial list can omit inaccessible items.

- **Show in Finder**, **Preview** and **Open** each require a separate choice and approval. Check the display Mac first. Finder selects the item. Quick Look and supported document apps open there. To view it on another Mac, authorize a copy first.
- Download a cloud-only file on the selected Mac before previewing or copying. A completed download or local write does not confirm an upload. Check the sync status. If the device is offline or locked, reconnect or unlock it. For a moved file, expired grant or conflict, refresh and select again.
- To save a copy, grant source reading and destination details and creation separately. Review both locations, the filename and size. The native copy flow accepts one ordinary file up to 192 KiB. Choose a new name to avoid collisions. An interrupted write can have an unknown result. Check the receipt and destination before making another request.

Device files have no automatic content reads, Chat, widget or background actions. A Grapher document requires the separate Mathematics workflow and its own permission.

### Local checks

Use Node.js 24.12 or later. The [pinned component tools](.github/workflows/check.yml) predate the new connector paths. Until the workflow pin is updated, set `AIDES_COMPONENT_CLI` to the absolute path of a local CLI with support for `connectors/`, `chatSummary` v1 and `widgetPresentation` v1. Use a disposable debug workspace and synthetic data for installation tests. Keep release authorization separate.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="${AIDES_COMPONENT_CLI:-$PWD/.aides-tools/cli/index.mts}"
for check in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$check" component || exit 1
done
for contract in test/fixtures/contracts*.json
do
  node "$AIDES_COMPONENT_CLI" test component "$contract" || exit 1
done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Run the native renderer offline with a synthetic fixture. For the widget use component/widgets/pinned.json. For the metadata preview use component/views/locations.json with test/fixtures/locations.json. The live Locations browser and copy approvals require an authorized debug host. Check both en and zh-Hans with normal, empty, denied and error states.

~~~sh
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/organizer.json" --fixture "$PWD/test/fixtures/preview.json" --state normal --component-language en
~~~

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and
[development checklist](AGENTS.md). Include a synthetic regression case and update the
[changelog](CHANGELOG.md) for behavior changes. GitHub Releases document
official versions. Production installations use only the signed Aides catalog.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.

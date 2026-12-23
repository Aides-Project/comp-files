# Files

Browse authorized locations, preview a file on its own Mac and organize files on the workspace host. Files 1.3 requires Aides 0.8.1 with host file v1 and apple v1. Chat organization uses a local model.

## File locations

In an Area, choose **Files on a Mac**, select the Mac and grant **Browse**. On that Mac pick one file or folder, then bind **File locations** to the new connection. Add a separate connection for each root. Choose local files, iCloud Drive, a mounted volume or a synced folder on that Mac. A synced folder and a cloud API connection have separate permissions. Aides never asks for an Apple Account password.

Open **File locations** or the **Locations** tab in **Files**. Choose a source by device or service, account and root. Only sources connected to this Area and allowed for the current project are available. OneDrive, WebDAV and Google Drive require their own components and grants. The native browser shows permitted actions for the current item. Search covers the current folder. Open a folder to go deeper. A partial list can omit inaccessible items.

- **Show in Finder**, **Preview** and **Open** each require a separate choice and approval. Check the display Mac first. Finder selects the item. Quick Look and supported document apps open there. To view it on another Mac, authorize a copy first.
- Download a cloud-only file on the selected Mac before previewing or copying. A completed download or local write does not confirm an upload. Check the sync status. If the device is offline or locked, reconnect or unlock it. For a moved file, expired grant or conflict, refresh and select again.
- To save a copy, grant source reading and destination details and creation separately. Review both locations, the filename and size. The native copy flow accepts one ordinary file up to 192 KiB. Choose a new name to avoid collisions. An interrupted write can have an unknown result. Check the receipt and destination before making another request.

Device files have no automatic content reads, Chat, widget or background actions. A Grapher document requires the separate Mathematics workflow and its own permission.

## Organize selected host files

Compare, copy, move and rename selected files on the workspace host. In a selected Area, enable Selected files, choose a file or folder on the host and bind the Skill. Grant list for folder metadata and read separately for hashes, byte comparisons or previews. The selected file alone works without a directory grant. Transfer is a separate, optional grant for manual saves to this Mac. Chat and the widget cannot request it. Files runs no commands and performs no background transfers.

Try “Check the selected reports for duplicate content and show the evidence.” Equal sizes identify candidates. Select 2–32 files for each duplicate check. The host hashes whole equal-size groups within 256 MiB per call. Only files in the same verified group passed byte comparison. A limit leaves that group unresolved. Group numbers apply to one response. The host excludes symbolic links, hard links and subfolders. A missing entry is never evidence of uniqueness. Reopen a changed selection after a conflict, host restart or reconnection. Disable the Area or revoke the connection to stop access.

## Storage and compatibility

There is no component database or data migration. Files 1.2.0 remains the compatible version for Aides 0.8.0. Review the new capabilities before upgrading. Host selections and pins never authorize a device location. Source files remain on their original device after removal. Keep an independent backup before reorganizing files. Rebind after changing scope. Leave an incompatible version disabled and use the last trusted compatible build. Only the signed official catalog supports production installs.

## Development

Use Node.js 24.12 or later. The local checkout below matches both workflow pins. Use a disposable debug workspace and synthetic data for installation tests. Keep release authorization separate.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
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

## Organize safely

Choose an output folder separately to create folders or copies. A move requires the source move grant, even for an in-place rename. Select the same folder for both roles to rename files there. Files never requests overwrite or delete. A copy needs read access. Originals stay in place unless a move is explicitly approved.

Try “Prefix my selected text files with Week-, number them from 007 and show conflicts before renaming.” The local Agent calls rename with the ordered selection, prefix, suffix and starting number. Set the start to zero to keep the original stems. Positive starts from 1 to 9999 produce at least three digits. Extensions stay intact. Only a fully ready preview returns proposals for a separate move approval. Check the per-item preview and approve only the ready subset after verifying the host and both paths. A batch accepts 1–32 rows and up to 256 MiB of copied data. Case-insensitive collisions and swaps block moves. Across volumes, create a separate copy and retain the source.

Only an ok row in the receipt confirms success. On interruption use the approval UUID in the same device, entry and binding to check the receipt. Check both folders independently before proposing anything new. Never retry the whole batch automatically. Removing the component leaves approved changes in place. Preserve source backups separately.

## Native View and Widget

Open **Files** on the same connection as the Skill and select **Organize files**. The table can filter and sort the current 50 items. Change the offset and reload for additional pages. Select a file for a native preview. With a folder grant, check the host and both folder names manually. If needed, inspect excluded hard links in separate 50-name pages. Use the next offset from the folder check while more links remain. These diagnostics require list permission on a folder.

To bring a single copy to the Mac running the View, grant **list**, **read** and **transfer** for the source on the workspace host. Choose one **Source file**, click **Save a copy on this Mac…** and choose an unused destination in the native save dialog. This action uses the existing workspace connection. It does not use the host output folder. The original stays on the host. A saved copy remains on this Mac after revocation or removal. If interrupted, check the destination and reconnect before selecting the source again. If the dialog is unavailable, check both Aides versions and the source grants.

Open **Check duplicates or rename a batch** and select up to 32 files in order. Check at least two for duplicates or preview a rename with a prefix, suffix and starting number. Renaming requires move and output creation rights. Use at most 180 UTF-8 bytes for both affixes together. After a conflict, edit the rule or selection and preview again. Another action or a form change clears the preview. Review the exact proposals and approve them only if correct. Use the single-file and paired controls for individual names or copies. The approval shows the actual source and destination paths. Confirm them there. No file content loads automatically.

Use a separate Pinned file metadata connection with **Choose file** and only List files. Bind the Pinned file widget to that connection. The widget displays the selected name, size and media type. Re-select a changed file and save the widget again. The host rejects folder grants even when only one file is visible. Rebind old folder pins to an individual file after upgrading. The widget receives no path, handle, digest or content.

Run the native renderer offline with a synthetic fixture. For the widget use component/widgets/pinned.json. For the metadata preview use component/views/locations.json with test/fixtures/locations.json. The live Locations browser and copy approvals require an authorized debug host. Check both en and zh-Hans with normal, empty, denied and error states.

~~~sh
"$AIDES_DESKTOP" --component-preview "$PWD/component/views/organizer.json" --fixture "$PWD/test/fixtures/preview.json" --state normal --component-language en
~~~

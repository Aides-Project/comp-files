# Changelog

The 1.0.0 and 1.1.0 entries document development milestones. The signed catalog first lists Files at 1.2.0.

## Unreleased

- Preview one pinned file in three widget sizes with sample metadata in English and Simplified Chinese. The default size is medium. This source requires Aides 0.8.6 or later and keeps the existing single-file grant.
- 置顶文件小组件新增小、中、大三档中英文示例预览，默认中号。需要 Aides 0.8.6 或更高版本，沿用原有的单文件授权。

## 1.4.0

### Added

- Files 1.4.0 previews proposed names, per-file conflicts and byte comparisons in local Chat. The English and Simplified Chinese tables open Files when the same connection is available.
- The 1.3.0 milestone adds the File locations view in English and Simplified Chinese. Choose a separate Mac location for local files, iCloud Drive, mounted volumes or synced folders.
- Request Finder, Quick Look, Open, download and verified copy actions from the native Locations browser.

### Upgrade

- The 1.4.0 development build needs Aides 0.8.3 and chatSummary v1. Chat previews expire and grant no new access. Reselect changed files and review each change before approval.
- Grant Mac access separately. The host organizer, manual save, local Skill and pinned widget keep their existing scopes. No files need migration.

## 1.2.0

### Added

- Save one selected host file with a new button in English and Simplified Chinese. The desktop app handles destination selection and verification.

### Upgrade

- Grant transfer separately on the host to use this view-only action.

## 1.1.0

### Added

- Check folder details, see byte-verified groups and preview renames for up to 32 selected files.
- Use batch controls in English and Simplified Chinese. Only the latest conflict-free preview can proceed to move approval.

### Upgrade

- The widget now requires one host-selected file. Replace older folder pins by choosing an individual file.

## 1.0.0

### Added

- List selected files, preview them in Aides and verify matches with SHA-256 and byte comparisons.
- Preview conflicts, propose changes in bounded batches and reconcile interrupted operations.
- Review changes and look up receipts in English or Simplified Chinese. Bind a pinned-file widget independently.

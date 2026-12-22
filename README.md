# Files

Find and compare files on the Aides workspace host. Requires Aides 0.9.0, host file v1 and a local model for Chat. In a selected Area, enable Selected files, choose a file or folder on the host and bind the Skill. Grant list for folder metadata and read separately for hashes, byte comparisons or previews. The selected file alone works without a directory grant. No transfer, command, network or background access is used.

Try “Check the selected reports for duplicate content and show the evidence.” Equal sizes identify candidates. Matching SHA-256 values still need byte comparison. The host excludes symbolic links, hard links and subfolders. A missing entry is never evidence of uniqueness. Reopen a changed selection after a conflict, host restart or reconnection. Disable the Area or revoke the connection to stop access.

## Storage and compatibility

There is no component database or data migration. Source files remain on their original device after removal. Keep an independent backup before reorganizing files. Rebind after changing scope. Leave an incompatible version disabled and use the last trusted compatible build. Only the signed official catalog supports production installs.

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
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

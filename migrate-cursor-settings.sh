#!/bin/sh

# Set source and destination paths for VSCode settings
USER_SETTINGS="$HOME/Library/Application Support/Cursor/User/settings.json"
WORKSPACE_DIR="$(pwd)/.vscode"
WORKSPACE_SETTINGS="$WORKSPACE_DIR/settings.json"

# Check if user VSCode settings exist
if [ ! -f "$USER_SETTINGS" ]; then
  echo "VSCode user settings not found at $USER_SETTINGS"
  exit 1
fi

# Create workspace .vscode directory if it doesn't exist
mkdir -p "$WORKSPACE_DIR"

# Copy user VSCode settings to workspace
cp "$USER_SETTINGS" "$WORKSPACE_SETTINGS"

echo "VSCode user settings migrated to $WORKSPACE_SETTINGS"
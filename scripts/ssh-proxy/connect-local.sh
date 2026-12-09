#!/bin/sh
set -e

# Get the script's directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "Script directory: $SCRIPT_DIR"

# Check if the SSH key exists
if [ ! -f "$SCRIPT_DIR/ssh.pem" ]; then
    echo "SSH key file not found. Please ensure ssh.pem exists in the script directory."
    exit 1
fi

# Start the SSH tunnel
ssh -N -o StrictHostKeyChecking=no -o ExitOnForwardFailure=yes \
    -i "$SCRIPT_DIR/ssh.pem" \
    -L 127.0.0.1:27017:vently-docdb-dev-122610503344.us-west-2.docdb-elastic.amazonaws.com:27017 \
    ec2-user@ec2-52-37-34-167.us-west-2.compute.amazonaws.com

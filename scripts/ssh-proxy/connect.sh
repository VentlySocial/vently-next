#!/bin/sh
set -e

bind_address="${SSH_PROXY_BIND_ADDRESS:-127.0.0.1}"

# Start the SSH tunnel
ssh -N -o StrictHostKeyChecking=no -o ExitOnForwardFailure=yes \
    -i "/root/.ssh/ssh.pem" \
    -L "${bind_address}:27017:vently-docdb-dev-122610503344.us-west-2.docdb-elastic.amazonaws.com:27017" \
    ec2-user@ec2-52-37-34-167.us-west-2.compute.amazonaws.com

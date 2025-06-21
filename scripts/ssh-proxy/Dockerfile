FROM alpine:latest

# Install OpenSSH client and netcat
RUN apk add --no-cache openssh-client netcat-openbsd

# Create a directory for SSH keys
RUN mkdir -p /root/.ssh

# Copy the SSH key and set permissions
COPY ssh.pem /root/.ssh/ssh.pem
RUN chmod 600 /root/.ssh/ssh.pem

# Copy the connect script and make it executable
COPY connect.sh /root/connect.sh
RUN chmod +x /root/connect.sh

# Run the connect script
CMD ["/root/connect.sh"] 
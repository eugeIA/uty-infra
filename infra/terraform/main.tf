provider "aws" {
  region = "us-east-1"
}

# Security Group
resource "aws_security_group" "vps_sg" {
  name        = "vps-security-group"
  description = "Allow SSH from my IP, HTTP/HTTPS from anywhere"

  # Ingress SSH limité à ton IP
  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["143.105.215.212/32"] # remplace TA_IP_PUBLIQUE par ton IP
  }

  # Ingress HTTP ouvert au public
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Ingress HTTPS ouvert au public
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Egress : tout Internet
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "uty_server" {
  ami           = "ami-0c02fb55956c7d316" # Ubuntu 22.04 LTS us-east-1
  instance_type = "t2.micro"
  key_name      = "uty-api-ssh"
  security_groups = [aws_security_group.vps_sg.name]

  tags = {
    Name = "uty-api"
  }
}

output "instance_ip" {
    value = aws_instance.uty_server.public_ip
}
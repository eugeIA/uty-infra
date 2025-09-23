
resource "aws_security_group" "vps_sg" {
  name        = "${var.instance_name}-sg"
  description = "Security Group for ${var.instance_name}"

  ingress {
    description = "SSH from my IP"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["${var.my_ip}/32"]
  }

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "uty_server" {
  ami           = var.ami
  instance_type = var.instance_type
  key_name      = var.key_name
  security_groups = [aws_security_group.vps_sg.name]

  tags = {
    Name = var.instance_name
  }
}


resource "local_file" "ansible_inventory" {
  content  = <<EOT
[${var.instance_name}]
${aws_instance.uty_server.public_ip} ansible_user=ubuntu ansible_ssh_private_key_file=~/.ssh/uty-api-keys.pem
EOT
  filename = "${path.module}/../../../ansible/inventories/${var.instance_name}.ini"
}



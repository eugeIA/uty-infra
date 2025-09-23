module "staging_server" {
  source        = "../../modules/ec2"
  instance_name = "uty-api-staging"
  instance_type = var.instance_type
  key_name      = var.key_name
  my_ip         = var.my_ip
  ami           = var.ami
}

output "staging_ip" {
  value = module.staging_server.public_ip
}


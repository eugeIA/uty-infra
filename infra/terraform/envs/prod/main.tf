module "prod_server" {
  source        = "../../modules/ec2"
  instance_name = "uty-api-prod"
  instance_type = var.instance_type
  key_name      = var.key_name
  my_ip         = var.my_ip
  ami           = var.ami
}

output "prod_ip" {
  value = module.prod_server.public_ip
}

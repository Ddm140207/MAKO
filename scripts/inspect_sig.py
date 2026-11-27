import inspect, spl.token.instructions as i
print("create_idempotent:", inspect.signature(i.create_idempotent_associated_token_account))
print("transfer_checked:", inspect.signature(i.transfer_checked))
print("get_ata:", inspect.signature(i.get_associated_token_address))
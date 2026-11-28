from solders.keypair import Keypair
import json
kp = Keypair()
secret = json.dumps(list(bytes(kp)))
print("PUBLIC_KEY:", str(kp.pubkey()))
print("PRIVATE_KEY_JSON:", secret)
open("C:/Users/pator/AppData/Local/Temp/opencode/solana_key.txt","w").write(secret+"\n"+str(kp.pubkey()))
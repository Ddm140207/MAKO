from solders.keypair import Keypair
import json
kp = Keypair()
print("RECIPIENT:", str(kp.pubkey()))
open("C:/Users/pator/AppData/Local/Temp/opencode/recipient.txt","w").write(str(kp.pubkey()))
import json, time
from solana.rpc.api import Client
from solders.pubkey import Pubkey
secret=json.load(open("C:/Users/pator/AppData/Local/Temp/opencode/solana_key.txt")) if False else None
# read key file first line
lines=open("C:/Users/pator/AppData/Local/Temp/opencode/solana_key.txt").read().splitlines()
import json
kp_bytes=json.loads(lines[0])
from solders.keypair import Keypair
kp=Keypair.from_bytes(bytes(kp_bytes))
client=Client("https://api.devnet.solana.com")
pubkey=kp.pubkey()
print("sender", pubkey)
resp=client.request_airdrop(pubkey, 2_000_000_000)
print("airdrop resp", resp)
sig=resp.value
# wait
for i in range(30):
    st=client.get_signature_statuses([sig])
    if st.value and st.value[0] and st.value[0].confirmation_status in ("confirmed","finalized"):
        print("confirmed", st.value[0].confirmation_status)
        break
    time.sleep(1)
bal=client.get_balance(pubkey)
print("balance lamports", bal.value)
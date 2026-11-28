p="C:/Users/pator/Desktop/MAKO/backend/.env"
s=open(p).read()
secret=open("C:/Users/pator/AppData/Local/Temp/opencode/solana_key.txt").read().splitlines()[0]
recipient=open("C:/Users/pator/AppData/Local/Temp/opencode/recipient.txt").read().strip()
s=s.replace("SOLANA_PRIVATE_KEY=", "SOLANA_PRIVATE_KEY="+secret)
s=s.replace("MAKO_TREASURY_WALLET=", "MAKO_TREASURY_WALLET="+recipient)
s=s.replace("MAKO_BILLING_WALLET=", "MAKO_BILLING_WALLET="+recipient)
open(p,"w").write(s)
print("done", recipient)
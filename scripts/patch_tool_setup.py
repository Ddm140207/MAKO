p="C:/Users/pator/Desktop/MAKO/backend/app/services/tool_setup.py"
s=open(p).read()
s=s.replace("return sol.get_balance_sol(", "return await sol.get_balance_sol(")
s=s.replace("return sol.get_usdc_balance(", "return await sol.get_usdc_balance(")
s=s.replace("return sol.verify_transaction(", "return await sol.verify_transaction(")
s=s.replace("return sol.transfer_sol(", "return await sol.transfer_sol(")
s=s.replace("return sol.transfer_usdc(", "return await sol.transfer_usdc(")
open(p,"w").write(s)
print("done")
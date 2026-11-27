p="C:/Users/pator/Desktop/MAKO/backend/app/models/identity.py"
s=open(p).read()
s=s.replace("from sqlalchemy.dialects.postgresql import UUID as PGUUID\n","")
s=s.replace("PGUUID(as_uuid=True)","Uuid(as_uuid=True)")
s=s.replace("from sqlalchemy import String, Boolean, DateTime, ForeignKey, Enum as SAEnum, Text",
            "from sqlalchemy import String, Boolean, DateTime, ForeignKey, Enum as SAEnum, Text, Uuid")
open(p,"w").write(s)
print("ok")
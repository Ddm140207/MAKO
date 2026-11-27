import spl.token.instructions as i
print("token instructions:", [x for x in dir(i) if 'transfer' in x.lower() or 'associated' in x.lower() or 'create' in x.lower()])
import spl.associated_token as a
print("associated:", [x for x in dir(a) if not x.startswith('__')])
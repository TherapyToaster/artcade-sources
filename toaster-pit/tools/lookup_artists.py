#!/usr/bin/env python3
"""Artist lookup for gifwall credits. Tezos: objkt.com creators (alias). Ethereum/Base: token metadata
(created_by/artist), else the ENS name of the contract owner() (single-artist contracts)."""
import json, urllib.request, time, sys
def get(u, body=None):
    h = {'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json'}
    err = None
    for a in range(3):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(u, body, h), timeout=25).read())
        except Exception as e: err = e; time.sleep(1.5)
    return {'_err': repr(err)}
RPC = {'ethereum': 'https://ethereum-rpc.publicnode.com', 'base': 'https://base-rpc.publicnode.com'}
Q = 'query($c:String!,$t:String!){token(where:{fa_contract:{_eq:$c},token_id:{_eq:$t}}){name creators{holder{alias address}}}}'
def lookup(o):
    r = {}
    if o['chain'] == 'tezos':
        j = get('https://data.objkt.com/v3/graphql', json.dumps({'query': Q, 'variables': {'c': o['contract'], 't': o['token_id']}}).encode())
        try: r['creators'] = [c['holder']['alias'] for c in j['data']['token'][0]['creators'] if c['holder']['alias']]
        except Exception: r['raw'] = str(j)[:200]
    elif o['chain'] in RPC:
        host = 'eth' if o['chain'] == 'ethereum' else 'base'
        j = get(f"https://{host}.blockscout.com/api/v2/tokens/{o['contract']}/instances/{o['token_id']}")
        md = (j or {}).get('metadata') or {}
        for k in ('created_by', 'artist', 'creator', 'author'):
            if isinstance(md.get(k), str) and md[k].strip(): r['md'] = md[k].strip()
        for a in md.get('attributes') or []:
            if isinstance(a, dict) and str(a.get('trait_type', '')).lower() in ('artist', 'creator', 'created by', 'author'): r['md'] = str(a.get('value'))
        o2 = get(RPC[o['chain']], json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': 'eth_call', 'params': [{'to': o['contract'], 'data': '0x8da5cb5b'}, 'latest']}).encode())
        res = o2.get('result') if isinstance(o2, dict) else None
        if res and len(res) >= 66 and int(res, 16):
            owner = '0x' + res[-40:]
            b = get(f"https://{host}.blockscout.com/api/v2/addresses/{owner}")
            if b.get('ens_domain_name'): r['ens'] = b['ens_domain_name']
    return r
if __name__ == '__main__':
    meta = json.load(open(sys.argv[1])); out = {}
    for o in meta:
        out[o['path']] = lookup(o); print(o['chain'], o['path'][:60], out[o['path']], flush=True)
    json.dump(out, open(sys.argv[2], 'w'), indent=1, ensure_ascii=False)

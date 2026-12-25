// Phòng chơi 2 máy nối thẳng với nhau bằng WebRTC (PeerJS). Mã phòng 4 số chính là địa chỉ của máy chủ phòng.
// Cùng kiểu hàm với phòng của claude.ai: peers, presence, onPeers, join, leave.
const P2P = (() => {
  if (!window.Peer || !window.RTCPeerConnection) return null;
  const OPT = window.P2P_OPT || {}, idOf = name => 'cauconca-v1-' + name, err = m => new Error(m);
  function open(id) { return new Promise((ok, no) => { const p = id ? new Peer(id, OPT) : new Peer(OPT), t = setTimeout(() => { p.destroy(); no(err('net')); }, 12000);
    p.once('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { if (!p.open && !p.was) { clearTimeout(t); p.destroy(); no(err(e.type === 'unavailable-id' ? 'taken' : 'net')); } }); p.once('open', () => p.was = 1); }); }
  async function join(name) {
    const host = !!Net.host, peer = await open(host ? idOf(name) : ''), me = peer.id, L = new Map(), hs = [], down = []; let mine = {}, seq = 0, gone = false;
    const peers = () => [{ peer: me, presence: mine, sameTab: true }, ...[...L].map(([k, v]) => ({ peer: k, presence: v.p, sameTab: false }))];
    const fire = () => { if (!gone) for (const h of hs) h({ peers: peers() }); };
    const put = v => { const d = v.c.dataChannel; if (v.c.open && d && d.bufferedAmount < 60000) v.c.send({ s: ++seq, p: mine }); };
    const drop = k => { const v = L.get(k); if (!v) return; L.delete(k); v.c.close(); fire(); if (!host && !gone) down.forEach(f => f()); };
    const add = c => { const v = { c, p: {}, s: 0, at: Date.now() }; L.set(c.peer, v); c.on('data', d => { if (!d || typeof d !== 'object' || L.get(c.peer) !== v) return; v.at = Date.now(); if (!(d.s > v.s) || !d.p || typeof d.p !== 'object') return; v.s = d.s; v.p = d.p; fire(); }); c.on('close', () => { if (L.get(c.peer) === v) drop(c.peer); }); c.on('error', () => {}); put(v); fire(); };
    if (host) peer.on('connection', c => { if (L.size >= 4) return c.on('open', () => c.close()); c.on('open', () => add(c)); });
    else await new Promise((ok, no) => { const c = peer.connect(idOf(name), { serialization: 'json', reliable: false }), stop = m => { clearTimeout(t); peer.destroy(); no(err(m)); }, t = setTimeout(() => stop('p2p'), 15000);
      peer.on('error', e => { if (!L.size) stop(e.type === 'peer-unavailable' ? 'no-host' : 'net'); }); c.on('open', () => { clearTimeout(t); add(c); ok(); }); });
    // Điện thoại chuyển sang ứng dụng khác rồi quay lại thì nối lại với máy ghép phòng, giữ nguyên mã
    const again = () => { if (!gone && host && !peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch {} };
    const see = () => { if (!document.hidden) { for (const v of L.values()) v.at = Math.max(v.at, Date.now() - 14000); again(); } };
    const iv = setInterval(() => { again(); if (document.hidden) return; for (const [k, v] of L) { put(v); if (Date.now() - v.at > 20000) drop(k); } }, 2500);
    addEventListener('visibilitychange', see); const bye = () => peer.destroy(); addEventListener('pagehide', bye);
    return { peers, onPeers: (h, d) => { hs.push(h); if (d) down.push(d); setTimeout(fire); return () => {}; },
      presence: async q => { mine = { ...mine, ...q }; for (const k in mine) if (mine[k] === null) delete mine[k]; for (const v of L.values()) put(v); },
      leave: async () => { if (gone) return; gone = true; clearInterval(iv); removeEventListener('visibilitychange', see); removeEventListener('pagehide', bye); for (const v of L.values()) v.c.close(); setTimeout(() => peer.destroy(), 300); } };
  }
  return { join, peers: () => [], presence: async () => {}, onPeers: () => () => {} };
})();

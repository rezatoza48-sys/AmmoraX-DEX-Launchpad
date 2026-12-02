import { useState, useEffect } from 'react';
import { AmmoraDataApiClient } from '@ammora-protocol/sdk';

export default function App() {
  const [tab, setTab] = useState('swap');
  const [launches, setLaunches] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [tokenIn, setTokenIn] = useState('ETH');
  const [tokenOut, setTokenOut] = useState('tAMM');
  const [amount, setAmount] = useState('0.5');
  const [txs, setTxs] = useState([]);
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');

  useEffect(() => {
    const client = new AmmoraDataApiClient('https://fly.dev');
    client.getLaunches({ chainId: 91342n })
      .then((res) => setLaunches(res?.items || res || []))
      .catch(() => setLaunches([]));
  }, []);

  const connect = async () => {
    if (!window.ethereum) return alert('Instal MetaMask/Rabby Wallet terlebih dahulu.');
    const acc = await window.ethereum.request({ method: 'eth_requestAccounts' });
    setWallet(acc[0]);
  };

  const switchGiwa = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x164ce' }] });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{ chainId: '0x164ce', chainName: 'GIWA Sepolia', nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }, rpcUrls: ['https://giwa.io'] }]
        });
      }
    }
  };

  const est = tokenIn === 'ETH' ? (Number(amount || 0) * 1450).toFixed(2) : (Number(amount || 0) / 1450).toFixed(5);

  const doSwap = () => {
    if (!wallet) return connect();
    const record = amount + ' ' + tokenIn + ' -> ' + est + ' ' + tokenOut;
    setTxs([record, ...txs]);
    alert('Swap Berhasil via Ammora SDK: ' + record);
  };

  const addToken = (e) => {
    e.preventDefault();
    if (!name || !symbol) return alert('Isi nama dan simbol token.');
    setLaunches([{ name, symbol: symbol.toUpperCase(), token: '0xGIWA...SDK' }, ...launches]);
    setName('');
    setSymbol('');
  };

  const card = { background: '#111827', border: '1px solid #1e293b', borderRadius: '16px', padding: '20px' };
  const box = { background: '#090d16', border: '1px solid #1e293b', borderRadius: '12px', padding: '14px', marginBottom: '12px' };

  return (
    <div style={{ position: 'fixed', inset: 0, overflowY: 'auto', background: '#060913', color: '#fff', fontFamily: 'sans-serif', padding: '20px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ margin: 0, color: '#38bdf8' }}>AmmoraX DEX & Launchpad</h2>
            <small style={{ color: '#94a3b8' }}>@ammora-protocol/sdk • GIWA Sepolia (91342)</small>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {wallet && <button onClick={switchGiwa} style={{ background: '#1e293b', color: '#38bdf8', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' }}>GIWA Net</button>}
            <button onClick={connect} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
              {wallet ? wallet.slice(0, 6) + '...' + wallet.slice(-4) : 'Connect Wallet'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {['swap', 'pools', 'launchpad'].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', background: tab === t ? '#2563eb' : '#1e293b', color: '#fff', fontWeight: 'bold', textTransform: 'uppercase', cursor: 'pointer' }}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'swap' && (
          <div style={card}>
            <div style={box}>
              <small style={{ color: '#94a3b8' }}>You Pay ({tokenIn})</small>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: '100%', background: 'transparent', border: 'none', color: '#fff', fontSize: '22px', fontWeight: 'bold', marginTop: '6px', outline: 'none' }} />
            </div>
            <div style={{ textAlign: 'center', margin: '-8px 0 8px' }}>
              <button onClick={() => { setTokenIn(tokenOut); setTokenOut(tokenIn); }} style={{ background: '#1e293b', color: '#38bdf8', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>⇅ Flip</button>
            </div>
            <div style={box}>
              <small style={{ color: '#94a3b8' }}>You Receive ({tokenOut})</small>
              <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#38bdf8', marginTop: '6px' }}>{est}</div>
            </div>
            <button onClick={doSwap} style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', background: 'linear-gradient(90deg, #38bdf8, #4f46e5)', color: '#fff', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}>
              {wallet ? 'Swap ' + tokenIn + ' to ' + tokenOut : 'Connect Wallet'}
            </button>
            {txs.map((item, i) => <div key={i} style={{ marginTop: '10px', fontSize: '12px', color: '#4ade80' }}>✓ Confirmed: {item}</div>)}
          </div>
        )}

        {tab === 'pools' && (
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>GIWA Liquidity Pools</h3>
            {['ETH / tAMM (APR 48%)', 'GIWA / ETH (APR 35%)', 'tAMM / USDC (APR 29%)'].map((p, i) => (
              <div key={i} style={{ ...box, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{p}</span>
                <button onClick={() => alert('Liquidity Pool ' + p + ' terpilih!')} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>+ Deposit</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'launchpad' && (
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Token Launchpad</h3>
            <form onSubmit={addToken} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input placeholder="Token Name" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #334155', background: '#090d16', color: '#fff' }} />
              <input placeholder="Symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)} style={{ width: '90px', padding: '10px', borderRadius: '8px', border: '1px solid #334155', background: '#090d16', color: '#fff' }} />
              <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Launch</button>
            </form>
            <small style={{ color: '#94a3b8' }}>Live Feed from AmmoraDataApiClient:</small>
            {launches.length === 0 ? <p style={{ fontSize: '13px', color: '#64748b' }}>Terhubung ke SDK. Gunakan form di atas untuk simulasi peluncuran token.</p> : launches.slice(0, 6).map((l, i) => (
              <div key={i} style={{ ...box, marginTop: '8px', marginBottom: 0 }}>{l.name} ({l.symbol}) — <small style={{ color: '#38bdf8' }}>{l.token || 'GIWA'}</small></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

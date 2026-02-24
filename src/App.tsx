import { useState, useEffect } from "react";

const FIREBASE_URL = "https://daito-momo-default-rtdb.firebaseio.com";
const ADMIN_PASSWORD = "daito2024";

const COLORS = {
  peach: "#F4A261",
  peachLight: "#FDEBD0",
  peachDark: "#E76F51",
  green: "#52796F",
  greenLight: "#84A98C",
  greenPale: "#CAD2C5",
  cream: "#FAF7F2",
  brown: "#6B4226",
  text: "#2D2D2D",
  textLight: "#666",
  white: "#FFFFFF",
  shadow: "rgba(107, 66, 38, 0.15)",
};

const styles = {
  app: {
    minHeight: "100vh",
    background: `linear-gradient(160deg, ${COLORS.peachLight} 0%, ${COLORS.cream} 50%, ${COLORS.greenPale} 100%)`,
    fontFamily: "'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif",
    color: COLORS.text,
  },
  header: {
    background: `linear-gradient(135deg, ${COLORS.green} 0%, ${COLORS.greenLight} 100%)`,
    color: COLORS.white,
    padding: "20px 20px 16px",
    boxShadow: `0 4px 20px ${COLORS.shadow}`,
  },
  headerTitle: { fontSize: "20px", fontWeight: "700", margin: 0, letterSpacing: "0.04em" },
  headerSub: { fontSize: "12px", opacity: 0.85, marginTop: "2px", letterSpacing: "0.06em" },
  container: { maxWidth: "480px", margin: "0 auto", padding: "20px 16px" },
  card: {
    background: COLORS.white,
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "16px",
    boxShadow: `0 2px 16px ${COLORS.shadow}`,
    border: `1px solid rgba(244,162,97,0.15)`,
  },
  cardTitle: {
    fontSize: "15px", fontWeight: "700", color: COLORS.green,
    marginBottom: "14px", display: "flex", alignItems: "center", gap: "6px",
  },
  btn: {
    background: `linear-gradient(135deg, ${COLORS.peach} 0%, ${COLORS.peachDark} 100%)`,
    color: COLORS.white, border: "none", borderRadius: "10px",
    padding: "12px 20px", fontSize: "15px", fontWeight: "700", cursor: "pointer",
    width: "100%", letterSpacing: "0.04em",
    boxShadow: `0 3px 12px rgba(231,111,81,0.35)`,
  },
  btnGreen: {
    background: `linear-gradient(135deg, ${COLORS.green} 0%, ${COLORS.greenLight} 100%)`,
    boxShadow: `0 3px 12px rgba(82,121,111,0.35)`,
  },
  btnSmall: { padding: "8px 14px", fontSize: "13px", width: "auto" },
  btnDanger: { background: "#e53e3e", boxShadow: "0 3px 12px rgba(229,62,62,0.3)" },
  input: {
    width: "100%", padding: "11px 14px",
    border: `1.5px solid ${COLORS.greenPale}`, borderRadius: "10px",
    fontSize: "15px", outline: "none", boxSizing: "border-box",
    background: COLORS.cream, color: COLORS.text,
  },
  label: { fontSize: "13px", fontWeight: "600", color: COLORS.textLight, marginBottom: "6px", display: "block" },
  varietyRow: {
    display: "flex", alignItems: "center", gap: "10px",
    padding: "12px 14px", background: COLORS.peachLight,
    borderRadius: "10px", marginBottom: "8px",
  },
  varietyName: { flex: 1, fontWeight: "600", fontSize: "15px", color: COLORS.brown },
  numberInput: {
    width: "72px", padding: "8px 10px",
    border: `1.5px solid ${COLORS.peach}`, borderRadius: "8px",
    fontSize: "16px", textAlign: "center", background: COLORS.white,
    color: COLORS.text, outline: "none", boxSizing: "border-box",
  },
  tabBar: { display: "flex", gap: "8px", marginBottom: "20px" },
  tab: {
    flex: 1, padding: "10px", borderRadius: "10px",
    border: `2px solid ${COLORS.greenPale}`, background: COLORS.white,
    fontSize: "14px", fontWeight: "600", cursor: "pointer", color: COLORS.textLight,
  },
  tabActive: { background: COLORS.green, color: COLORS.white, border: `2px solid ${COLORS.green}` },
  summaryRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 0", borderBottom: `1px solid ${COLORS.greenPale}`,
  },
  badge: {
    background: COLORS.green, color: COLORS.white,
    borderRadius: "20px", padding: "3px 12px", fontSize: "14px", fontWeight: "700",
  },
  memberEntry: { background: COLORS.peachLight, borderRadius: "10px", padding: "12px 14px", marginBottom: "8px" },
  memberName: { fontWeight: "700", fontSize: "14px", color: COLORS.brown, marginBottom: "6px" },
  alert: {
    background: "#FEF3CD", border: "1.5px solid #F6D860", borderRadius: "10px",
    padding: "12px 14px", fontSize: "13px", color: "#7B5A00", marginBottom: "14px",
  },
  success: {
    background: "#E8F5E9", border: "1.5px solid #81C784", borderRadius: "10px",
    padding: "20px", textAlign: "center", color: "#2E7D32",
  },
  loading: { textAlign: "center", padding: "40px 0", color: COLORS.textLight, fontSize: "15px" },
};

async function fbGet(path) {
  const res = await fetch(`${FIREBASE_URL}/${path}.json`);
  if (!res.ok) throw new Error("Firebase read error");
  return res.json();
}

async function fbSet(path, data) {
  const res = await fetch(`${FIREBASE_URL}/${path}.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Firebase write error");
  return res.json();
}

function AdminView() {
  const [tab, setTab] = useState("varieties");
  const [varieties, setVarieties] = useState([]);
  const [orders, setOrders] = useState({});
  const [newVariety, setNewVariety] = useState("");
  const [deadline, setDeadline] = useState("");
  const [orderOpen, setOrderOpen] = useState(true);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [v, o, d, op] = await Promise.all([
        fbGet("varieties"),
        fbGet("orders"),
        fbGet("deadline"),
        fbGet("orderOpen"),
      ]);
      setVarieties(v ? Object.values(v) : []);
      setOrders(o || {});
      setDeadline(d || "");
      setOrderOpen(op !== false && op !== null ? true : op === false ? false : true);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addVariety = async () => {
    const name = newVariety.trim();
    if (!name) return;
    const id = Date.now().toString();
    const updated = [...varieties, { id, name }];
    const obj = {};
    updated.forEach(v => { obj[v.id] = v; });
    await fbSet("varieties", obj);
    setVarieties(updated);
    setNewVariety("");
  };

  const removeVariety = async (id) => {
    const updated = varieties.filter(v => v.id !== id);
    const obj = {};
    updated.forEach(v => { obj[v.id] = v; });
    await fbSet("varieties", updated.length ? obj : null);
    setVarieties(updated);
  };

  const saveDeadline = async () => {
    await fbSet("deadline", deadline);
    setMsg("締切日を保存しました");
    setTimeout(() => setMsg(""), 2000);
  };

  const toggleOrder = async () => {
    const next = !orderOpen;
    await fbSet("orderOpen", next);
    setOrderOpen(next);
  };

  const clearOrders = async () => {
    if (!window.confirm("全注文データを削除しますか？")) return;
    await fbSet("orders", null);
    setOrders({});
  };

  const orderList = Object.values(orders);
  const summary = {};
  varieties.forEach(v => { summary[v.id] = { name: v.name, total: 0 }; });
  orderList.forEach(order => {
    (order.items || []).forEach(item => {
      if (summary[item.id]) summary[item.id].total += item.qty;
    });
  });

  if (loading) return <div style={styles.loading}>⏳ 読み込み中...</div>;

  return (
    <div>
      <div style={styles.tabBar}>
        {[["varieties", "🌱 品種管理"], ["summary", "📊 集計"], ["members", "👥 会員別"]].map(([key, label]) => (
          <button key={key}
            style={{ ...styles.tab, ...(tab === key ? styles.tabActive : {}) }}
            onClick={() => { setTab(key); load(); }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "varieties" && (
        <>
          <div style={styles.card}>
            <div style={styles.cardTitle}>⚙️ 注文受付の設定</div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "14px" }}>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>受付状態：</span>
              <button onClick={toggleOrder}
                style={{ ...styles.btn, ...styles.btnSmall, background: orderOpen ? COLORS.green : "#e53e3e", boxShadow: "none" }}>
                {orderOpen ? "✅ 受付中" : "🔒 受付停止"}
              </button>
            </div>
            <label style={styles.label}>注文締切日</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
                style={{ ...styles.input, flex: 1 }} />
              <button onClick={saveDeadline} style={{ ...styles.btn, ...styles.btnSmall }}>保存</button>
            </div>
            {msg && <div style={{ color: COLORS.green, fontSize: "13px", marginTop: "8px" }}>✓ {msg}</div>}
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>🌸 品種リスト</div>
            {varieties.length === 0 && (
              <div style={{ color: COLORS.textLight, fontSize: "14px", marginBottom: "14px" }}>まだ品種が登録されていません</div>
            )}
            {varieties.map(v => (
              <div key={v.id} style={styles.varietyRow}>
                <span style={styles.varietyName}>🍑 {v.name}</span>
                <button onClick={() => removeVariety(v.id)}
                  style={{ ...styles.btn, ...styles.btnSmall, ...styles.btnDanger }}>削除</button>
              </div>
            ))}
            <div style={{ marginTop: "14px" }}>
              <label style={styles.label}>新しい品種を追加</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input value={newVariety} onChange={e => setNewVariety(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addVariety()}
                  placeholder="例：白鳳、あかつき…"
                  style={{ ...styles.input, flex: 1 }} />
                <button onClick={addVariety} style={{ ...styles.btn, ...styles.btnSmall }}>追加</button>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === "summary" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>📊 品種別 合計注文本数</div>
          <div style={{ fontSize: "13px", color: COLORS.textLight, marginBottom: "14px" }}>
            回答者：{orderList.length}名
          </div>
          {varieties.map(v => (
            <div key={v.id} style={styles.summaryRow}>
              <div style={{ fontWeight: "700", fontSize: "15px" }}>🍑 {v.name}</div>
              <div style={styles.badge}>{summary[v.id]?.total || 0} 本</div>
            </div>
          ))}
          <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: `2px solid ${COLORS.peach}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: "700", color: COLORS.brown }}>合計</span>
            <span style={{ ...styles.badge, background: COLORS.peachDark, fontSize: "16px" }}>
              {Object.values(summary).reduce((s, v) => s + v.total, 0)} 本
            </span>
          </div>
          <button onClick={clearOrders}
            style={{ ...styles.btn, ...styles.btnDanger, marginTop: "16px", fontSize: "13px" }}>
            🗑 注文データをリセット
          </button>
        </div>
      )}

      {tab === "members" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>👥 会員別 注文内容</div>
          {orderList.length === 0 ? (
            <div style={{ color: COLORS.textLight, fontSize: "14px" }}>まだ注文がありません</div>
          ) : (
            orderList.map((order, i) => (
              <div key={i} style={styles.memberEntry}>
                <div style={styles.memberName}>👤 {order.name}</div>
                <div style={{ fontSize: "12px", color: COLORS.textLight, marginBottom: "6px" }}>
                  {new Date(order.submittedAt).toLocaleString("ja-JP")}
                </div>
                {(order.items || []).filter(it => it.qty > 0).map(item => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", padding: "2px 0" }}>
                    <span>{item.name}</span>
                    <span style={{ fontWeight: "700", color: COLORS.brown }}>{item.qty} 本</span>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function MemberView() {
  const [name, setName] = useState("");
  const [varieties, setVarieties] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [deadline, setDeadline] = useState("");
  const [orderOpen, setOrderOpen] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState("name");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [v, d, op] = await Promise.all([
          fbGet("varieties"),
          fbGet("deadline"),
          fbGet("orderOpen"),
        ]);
        const vList = v ? Object.values(v) : [];
        setVarieties(vList);
        const q = {};
        vList.forEach(item => { q[item.id] = 0; });
        setQuantities(q);
        setDeadline(d || "");
        setOrderOpen(op !== false);
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  const handleQtyChange = (id, val) => {
    const n = Math.max(0, parseInt(val) || 0);
    setQuantities(prev => ({ ...prev, [id]: n }));
  };

  const handleSubmit = async () => {
    const items = varieties.map(v => ({ id: v.id, name: v.name, qty: quantities[v.id] || 0 }));
    if (items.reduce((s, i) => s + i.qty, 0) === 0) {
      alert("1本以上入力してください");
      return;
    }
    const key = name.trim().replace(/[.#$[\]]/g, "_");
    await fbSet(`orders/${key}`, {
      name: name.trim(), items,
      submittedAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  if (loading) return <div style={styles.loading}>⏳ 読み込み中...</div>;

  if (!orderOpen) {
    return (
      <div style={styles.card}>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔒</div>
          <div style={{ fontWeight: "700", fontSize: "16px", marginBottom: "8px" }}>現在、注文受付を停止中です</div>
          <div style={{ color: COLORS.textLight, fontSize: "14px" }}>事務局にお問い合わせください</div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={styles.card}>
        <div style={styles.success}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🌸</div>
          <div style={{ fontSize: "18px", fontWeight: "700", marginBottom: "8px" }}>ご注文ありがとうございます！</div>
          <div style={{ fontSize: "14px", marginBottom: "16px" }}>{name} さんの注文を受け付けました</div>
          <div style={{ borderTop: "1px solid #81C784", paddingTop: "14px" }}>
            {varieties.map(v => quantities[v.id] > 0 && (
              <div key={v.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", padding: "3px 0" }}>
                <span>🍑 {v.name}</span>
                <strong>{quantities[v.id]} 本</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === "name") {
    return (
      <div style={styles.card}>
        <div style={styles.cardTitle}>📝 お名前を入力してください</div>
        {deadline && (
          <div style={styles.alert}>
            📅 注文締切：{new Date(deadline).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}
          </div>
        )}
        <label style={styles.label}>お名前</label>
        <input value={name} onChange={e => setName(e.target.value)}
          placeholder="例：山田 太郎"
          style={styles.input} />
        <div style={{ height: "16px" }} />
        <button onClick={() => { if (name.trim()) setStep("order"); else alert("お名前を入力してください"); }}
          style={styles.btn}>次へ →</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ ...styles.card, background: COLORS.peachLight, border: "none" }}>
        <div style={{ fontSize: "14px", color: COLORS.brown }}>
          👤 <strong>{name}</strong> さんの注文
        </div>
        {deadline && (
          <div style={{ fontSize: "12px", color: COLORS.textLight, marginTop: "4px" }}>
            📅 締切：{new Date(deadline).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}
          </div>
        )}
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>🌱 品種ごとに本数を入力</div>
        <div style={{ fontSize: "13px", color: COLORS.textLight, marginBottom: "14px" }}>
          ご希望の苗木の本数を入力してください（不要な品種は0のままで可）
        </div>
        {varieties.map(v => (
          <div key={v.id} style={styles.varietyRow}>
            <span style={styles.varietyName}>🍑 {v.name}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <button onClick={() => handleQtyChange(v.id, (quantities[v.id] || 0) - 1)}
                style={{ width: "32px", height: "32px", borderRadius: "8px", border: `1.5px solid ${COLORS.peach}`, background: COLORS.white, fontSize: "18px", cursor: "pointer", color: COLORS.peachDark }}>
                −
              </button>
              <input type="number" min="0" value={quantities[v.id] || 0}
                onChange={e => handleQtyChange(v.id, e.target.value)}
                style={styles.numberInput} />
              <button onClick={() => handleQtyChange(v.id, (quantities[v.id] || 0) + 1)}
                style={{ width: "32px", height: "32px", borderRadius: "8px", border: `1.5px solid ${COLORS.peach}`, background: COLORS.peach, fontSize: "18px", cursor: "pointer", color: COLORS.white }}>
                ＋
              </button>
              <span style={{ fontSize: "13px", color: COLORS.textLight, marginLeft: "2px" }}>本</span>
            </div>
          </div>
        ))}

        <div style={{ ...styles.summaryRow, marginTop: "10px", borderBottom: "none" }}>
          <span style={{ fontWeight: "700" }}>合計</span>
          <span style={styles.badge}>{Object.values(quantities).reduce((s, v) => s + v, 0)} 本</span>
        </div>

        <div style={{ height: "14px" }} />
        <button onClick={handleSubmit} style={styles.btn}>✅ 注文を送信する</button>
        <button onClick={() => setStep("name")}
          style={{ ...styles.btn, ...styles.btnGreen, marginTop: "8px", fontSize: "13px" }}>
          ← 名前を変更
        </button>
      </div>
    </div>
  );
}

function AdminLogin({ onLogin }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div style={styles.card}>
      <div style={styles.cardTitle}>🔐 事務局ログイン</div>
      <label style={styles.label}>パスワード</label>
      <input type="password" value={pw} onChange={e => { setPw(e.target.value); setErr(false); }}
        placeholder="パスワードを入力"
        style={{ ...styles.input, borderColor: err ? "#e53e3e" : undefined }} />
      {err && <div style={{ color: "#e53e3e", fontSize: "13px", marginTop: "6px" }}>パスワードが正しくありません</div>}
      <div style={{ height: "14px" }} />
      <button onClick={() => { pw === ADMIN_PASSWORD ? onLogin() : setErr(true); }} style={styles.btn}>
        ログイン
      </button>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState("member");
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  return (
    <div style={styles.app}>
      <div style={styles.header}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 style={styles.headerTitle}>🍑 大藤桃研究会</h1>
            <p style={styles.headerSub}>苗木注文フォーム</p>
          </div>
          <button
            onClick={() => {
              if (mode === "member") setMode("adminLogin");
              else { setMode("member"); setAdminLoggedIn(false); }
            }}
            style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "white", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", cursor: "pointer" }}>
            {mode === "member" ? "事務局" : "← 注文画面"}
          </button>
        </div>
      </div>

      <div style={styles.container}>
        {mode === "member" && <MemberView />}
        {mode === "adminLogin" && (
          adminLoggedIn
            ? <AdminView />
            : <AdminLogin onLogin={() => { setAdminLoggedIn(true); setMode("admin"); }} />
        )}
        {mode === "admin" && <AdminView />}
      </div>
    </div>
  );
}
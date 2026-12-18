const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!ADMIN_PASSWORD || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('请配置 ADMIN_PASSWORD、SUPABASE_URL、SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

// ===== 商品表：stock = 这个款的总额度（两个人额度 × 每人 3 个 = 6） =====
// 想改额度，直接改这里的 stock 数字即可
const PRODUCTS = [
  { id: '01', name: '官方应援棒 V2', en: 'OFFICIAL LIGHT STICK V2', krw: 47000, feeKrw: 3760, material: 'ABS、PC', desc: '官方应援棒 V2。', type: 'single', stock: 6 },
  { id: '03', name: '耳罩帽', en: 'EAR FLAP CAP', krw: 55000, feeKrw: 4400, material: '棉、仿毛皮', desc: '含随机小卡。', type: 'single', stock: 6 },
  { id: '04', name: '物件项链', en: 'OBJECT NECKLACE', krw: 35000, feeKrw: 3150, material: '黄铜、聚酯纤维', desc: '随机成员款式。', type: 'single', stock: 6 },
  { id: '05', name: '颈带挂扣', en: 'NECK STRAP HOLDER', krw: 38000, feeKrw: 3420, material: 'PU、外科钢、金属', desc: '十字造型挂扣。', type: 'single', stock: 6 },
  { id: '06', name: '鞋饰套装', en: 'SHOE CUSTOM SET', krw: 20000, feeKrw: 2000, material: '锌合金、聚酯纤维', desc: '鞋带及鞋饰组合。', type: 'single', stock: 6 },
  { id: '07', name: '金属托盘', en: 'METAL TRAY', krw: 20000, feeKrw: 2000, material: '不锈钢', desc: '金属托盘。', type: 'single', stock: 6 },
  { id: '08', name: '耳夹', en: 'EAR CUFF', krw: 29000, feeKrw: 2610, material: '黄铜', desc: '随机 1 款，含双面小卡。', type: 'single', stock: 6 },
  { id: '09', name: '相框钥匙扣', en: 'FRAME KEYRING', krw: 20000, feeKrw: 2000, material: '锌合金、磁铁、纸', desc: '按成员分别选择、分别计额度。', type: 'member', stock: 6, members: ['SANGYEON', 'JACOB', 'YOUNGHOON', 'HYUNJAE', 'JUYEON', 'KEVIN', 'Q', 'SUNWOO', 'ERIC'] },
  { id: '10', name: '照片长条挂幅', en: 'PHOTO SLOGAN', krw: 18000, feeKrw: 1800, material: '麂皮、PVC', desc: '按成员分别选择。', type: 'member', stock: 6, members: ['SANGYEON', 'JACOB', 'YOUNGHOON', 'HYUNJAE', 'JUYEON', 'KEVIN', 'Q', 'SUNWOO', 'ERIC'] },
  { id: '11', name: '塔罗卡套装', en: 'TAROT CARD SET', krw: 25000, feeKrw: 2250, material: '纸', desc: '塔罗卡套装。', type: 'single', stock: 6 },
  { id: '12', name: '照片铁盒', en: 'PHOTO TIN CASE', krw: 15000, feeKrw: 1500, material: '钢、纸', desc: '按成员分别选择。', type: 'member', stock: 6, members: ['SANGYEON', 'JACOB', 'YOUNGHOON', 'HYUNJAE', 'JUYEON', 'KEVIN', 'Q', 'SUNWOO', 'ERIC'] },
  { id: '13', name: '信件套装', en: 'LETTER SET', krw: 15000, feeKrw: 1500, material: '纸', desc: '按成员分别选择。', type: 'member', stock: 6, members: ['SANGYEON', 'JACOB', 'YOUNGHOON', 'HYUNJAE', 'JUYEON', 'KEVIN', 'Q', 'SUNWOO', 'ERIC'] },
  { id: '14', name: '随机小卡', en: 'RANDOM TRADING CARD', krw: 6000, feeKrw: 600, material: '纸', desc: '随机款，48 款中随机 3 张。', type: 'single', stock: 6 },
  { id: '15', name: '环保袋', en: 'REUSABLE BAG', krw: 10000, feeKrw: 1000, material: 'RPET', desc: '正反面设计如商品图。', type: 'single', stock: 6 },
  { id: '16', name: 'THE TOYZ 圣诞版挂件', en: 'THE TOYZ CHRISTMAS VER.', krw: 28000, feeKrw: 2520, material: '聚酯纤维、金属', desc: '9 个成员款式，各自独立计额度。', type: 'member', stock: 6, members: ['SANGMEONGI', 'COBTI', 'BBANGAJI', 'GOMGOMI', 'J', 'BBIN', 'MU', 'TTEONGUL', 'MERONGI'] },
  { id: '17', name: 'THE TOYZ 装饰零钱包', en: 'THE TOYZ ORNAMENT POUCH', krw: 18000, feeKrw: 1800, material: '聚酯纤维、金属', desc: '玩偶抽绳收纳袋。', type: 'single', stock: 6 }
];

const RATE = 0.0052;
function krw2rmb(w) { return Number((w * RATE).toFixed(2)); }
function getPrice(p) {
  const base = krw2rmb(p.krw);
  const fee = krw2rmb(p.feeKrw);
  return { base, fee, total: Number((base + fee).toFixed(2)) };
}

// ===== 额度表：每个「商品 + 款式」的总额度 =====
// key 格式：商品编号|款式。单款商品的款式统一记作「默认款」
const QUOTA = {};
(function buildQuota() {
  PRODUCTS.forEach(p => {
    if (p.type === 'member' && Array.isArray(p.members)) {
      p.members.forEach(m => { QUOTA[p.id + '|' + m] = p.stock; });
    } else {
      QUOTA[p.id + '|默认款'] = p.stock;
    }
  });
})();

function itemKey(id, opt) {
  return String(id) + '|' + String(opt || '默认款');
}
function itemLabel(id, opt) {
  const p = PRODUCTS.find(x => x.id === String(id));
  const name = p ? p.name : ('商品' + id);
  return (opt && opt !== '默认款') ? (name + ' · ' + opt) : name;
}

// 统计已占用额度：所有未取消的订单（含待确认）都算占用，防止超卖
async function loadSold() {
  if (!supabase) return {};
  const { data, error } = await supabase.from('orders').select('order_data');
  if (error) throw error;
  const sold = {};
  (data || []).forEach(row => {
    const o = row.order_data || {};
    if (o.status === '已取消') return;
    (o.items || []).forEach(it => {
      const k = itemKey(it.id, it.opt);
      sold[k] = (sold[k] || 0) + Number(it.qty || 0);
    });
  });
  return sold;
}

function requireCloud(res) {
  if (!supabase) { res.status(503).json({ error: '云端数据库未配置' }); return false; }
  return true;
}
function admin(req, res, next) {
  if (!ADMIN_PASSWORD || req.headers.authorization !== ADMIN_PASSWORD) return res.status(401).json({ error: '未授权' });
  next();
}

app.get('/api/products', (req, res) => res.json({ products: PRODUCTS.map(p => ({ ...p, ...getPrice(p) })), rate: RATE }));

// 前台读取当前剩余额度
app.get('/api/stock', async (req, res) => {
  try {
    if (!supabase) return res.json({ stock: {}, quota: QUOTA });
    const sold = await loadSold();
    const out = {};
    Object.keys(QUOTA).forEach(k => {
      const s = sold[k] || 0;
      out[k] = { cap: QUOTA[k], sold: s, left: Math.max(0, QUOTA[k] - s) };
    });
    res.set('Cache-Control', 'no-store');
    res.json({ stock: out, quota: QUOTA });
  } catch (e) {
    res.status(500).json({ error: '读取额度失败' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    if (!requireCloud(res)) return;
    const { buyerId, contact, buyer, delivery, address, note, items } = req.body;
    if (!buyerId || !contact || !buyer || !delivery || !Array.isArray(items) || !items.length || items.length > 30) {
      return res.status(400).json({ error: '信息不完整或商品数量超限' });
    }
    if (delivery === 'mail' && !address) return res.status(400).json({ error: '邮寄必须填写地址' });

    let total = 0, totalFee = 0;
    const itemsWithPrice = items.map(item => {
      const p = PRODUCTS.find(x => x.id === String(item.id));
      if (!p) throw Error('商品不存在');
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 3) throw Error(`${p.name} 每人每款限购3个`);
      let opt;
      if (p.type === 'member') {
        if (!p.members || !p.members.includes(item.opt)) throw Error('成员款选项无效');
        opt = String(item.opt);
      } else {
        opt = '默认款';
      }
      const pr = getPrice(p);
      const itemTotal = Number((pr.total * qty).toFixed(2));
      const itemFee = Number((pr.fee * qty).toFixed(2));
      total += itemTotal;
      totalFee += itemFee;
      return { ...item, id: p.id, opt, qty, price: pr.total, fee: pr.fee, itemTotal, itemFee };
    });

    // ===== 核心：提交前校验额度，超出就直接拒绝 =====
    const need = {};
    itemsWithPrice.forEach(it => {
      const k = itemKey(it.id, it.opt);
      need[k] = (need[k] || 0) + it.qty;
    });
    const sold = await loadSold();
    for (const k of Object.keys(need)) {
      const cap = QUOTA[k];
      if (cap === undefined) throw Error('商品额度未配置：' + k);
      const left = Math.max(0, cap - (sold[k] || 0));
      if (need[k] > left) {
        const [id, opt] = k.split('|');
        if (left <= 0) throw Error(`「${itemLabel(id, opt)}」额度已经接满，暂时无法下单`);
        throw Error(`「${itemLabel(id, opt)}」只剩 ${left} 个额度，你选了 ${need[k]} 个，请减少数量或换款`);
      }
    }

    const order = {
      id: 'TB' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase(),
      time: new Date().toLocaleString('zh-CN'),
      buyerId: String(buyerId).slice(0, 100),
      contact: String(contact).slice(0, 200),
      buyer: String(buyer).slice(0, 100),
      delivery,
      address: address || '',
      note: String(note || '').slice(0, 1000),
      items: itemsWithPrice,
      total: Number(total.toFixed(2)),
      totalFee: Number(totalFee.toFixed(2)),
      status: '待确认'
    };
    const { error } = await supabase.from('orders').insert({ id: order.id, status: order.status, order_data: order });
    if (error) throw error;
    res.json({ success: true, orderNo: order.id, total: order.total });
  } catch (e) {
    res.status(400).json({ error: e.message || '提交订单失败' });
  }
});

app.post('/api/admin/login', (req, res) => {
  if (ADMIN_PASSWORD && req.body.password === ADMIN_PASSWORD) res.json({ success: true });
  else res.status(401).json({ error: '密码错误' });
});

app.get('/api/admin/orders', admin, async (req, res) => {
  try {
    if (!requireCloud(res)) return;
    const { data, error } = await supabase.from('orders').select('order_data').order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ orders: (data || []).map(x => x.order_data) });
  } catch (e) {
    res.status(500).json({ error: '读取云端订单失败' });
  }
});

app.put('/api/admin/orders/:id/status', admin, async (req, res) => {
  try {
    if (!requireCloud(res)) return;
    const allowed = ['待确认', '已确认', '已付款', '已采购', '已发货', '已完成', '已取消'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ error: '状态无效' });
    const { data, error } = await supabase.from('orders').select('order_data').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ error: '订单不存在' });
    const order = { ...data.order_data, status: req.body.status };
    const upd = await supabase.from('orders').update({ status: req.body.status, order_data: order }).eq('id', req.params.id);
    if (upd.error) throw upd.error;
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: '更新云端订单失败' });
  }
});

app.delete('/api/admin/orders/:id', admin, async (req, res) => {
  try {
    if (!requireCloud(res)) return;
    const { error } = await supabase.from('orders').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: '删除云端订单失败' });
  }
});

app.listen(PORT, () => console.log(`Cloud app listening on ${PORT}`));

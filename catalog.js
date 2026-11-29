'use strict';
/* Sample catalogue for the simulated market. Every shop, product and price is
   fictional. `plan` feeds the seller calculator in this field order:
   budget, cpc, rate %, price, cost, fee %, refund %, returnCost, lift %, fixed, hours, wage. */
const L = value => (value && typeof value === 'object' && 'zh' in value) ? (siteLanguage === 'en' ? value.en : value.zh) : value;

const categories = [
 {id:'all', name:{zh:'全部',en:'All'}},
 {id:'electronics', name:{zh:'数码',en:'Electronics'}},
 {id:'home', name:{zh:'家居',en:'Home'}},
 {id:'kitchen', name:{zh:'厨房',en:'Kitchen'}},
 {id:'outdoor', name:{zh:'户外',en:'Outdoor'}},
 {id:'stationery', name:{zh:'文具',en:'Stationery'}},
 {id:'digital', name:{zh:'数字商品',en:'Digital'}},
 {id:'services', name:{zh:'服务',en:'Services'}}
];

const shops = {
 northwindow:{zh:'北窗数码',en:'Northwindow Tech'},
 keycove:{zh:'键岛',en:'Keycove'},
 greenstem:{zh:'青禾家居',en:'Greenstem Home'},
 ridgeline:{zh:'山野装备社',en:'Ridgeline Outfitters'},
 littlegrain:{zh:'小满文具',en:'Littlegrain Paper'},
 workshop:{zh:'模板工坊',en:'Template Workshop'},
 foundry:{zh:'工业影像社',en:'Foundry Frame Studio'},
 brewhouse:{zh:'晨焙咖啡器具',en:'Morning Brew Supply'}
};

const S = {
 free:{zh:'包邮',en:'Free shipping'},
 next:{zh:'次日发货',en:'Ships next day'},
 instant:{zh:'即时下载',en:'Instant download'},
 booking:{zh:'预约制',en:'By appointment'},
 r7:{zh:'7 天无理由退货',en:'7-day returns'},
 r15:{zh:'15 天无理由退货',en:'15-day returns'},
 rDigital:{zh:'下载前可全额退款',en:'Full refund before download'},
 rService:{zh:'开拍前可取消',en:'Cancel before the shoot'}
};

const catalog = [
 {id:'earbuds', cat:'electronics', shop:'northwindow', price:59, image:'assets/products/earbuds.svg',
  name:{zh:'无线降噪耳机 · 30 小时续航',en:'Wireless noise-cancelling earbuds, 30-hour battery'},
  tags:[S.free,S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r15,
  specs:[{zh:'主动降噪，通透模式',en:'Active noise cancelling with transparency mode'},{zh:'单次 7 小时，充电盒合计 30 小时',en:'7 hours per charge, 30 hours with the case'},{zh:'USB-C 与无线充电',en:'USB-C and wireless charging'}],
  plan:[400,1.1,2.2,59,22,5,10,7,60,0,3,25]},
 {id:'keyboard', cat:'electronics', shop:'keycove', price:89, image:'assets/products/keyboard.svg',
  name:{zh:'75% 配列机械键盘 · 热插拔',en:'75% mechanical keyboard, hot-swappable'},
  tags:[S.free], ship:{zh:'3–5 天送达',en:'Arrives in 3–5 days'}, returns:S.r15,
  specs:[{zh:'84 键，Gasket 结构',en:'84 keys, gasket mount'},{zh:'三模连接：有线 / 蓝牙 / 2.4G',en:'Wired, Bluetooth and 2.4 GHz'},{zh:'PBT 双色键帽',en:'Double-shot PBT keycaps'}],
  plan:[500,1.3,2,89,38,5,7,9,60,0,3,25]},
 {id:'lamp', cat:'home', shop:'northwindow', price:39, image:'assets/products/lamp.svg',
  name:{zh:'折叠护眼台灯 · 无频闪',en:'Folding LED desk lamp, flicker-free'},
  tags:[S.free,S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r7,
  specs:[{zh:'四档色温，无级调光',en:'Four colour temperatures, stepless dimming'},{zh:'折叠后可收进抽屉',en:'Folds flat to fit a drawer'},{zh:'底座带 USB 充电口',en:'USB charging port in the base'}],
  plan:[300,.8,2.8,39,15,5,8,6,65,0,2,25]},
 {id:'pourover', cat:'kitchen', shop:'brewhouse', price:65, image:'assets/products/pourover.svg',
  name:{zh:'手冲咖啡壶套装 · 细口壶 + 滤杯',en:'Pour-over coffee set: gooseneck kettle and dripper'},
  tags:[S.free], ship:{zh:'3–5 天送达',en:'Arrives in 3–5 days'}, returns:S.r7,
  specs:[{zh:'600 ml 不锈钢细口壶',en:'600 ml stainless gooseneck kettle'},{zh:'陶瓷滤杯与 40 张滤纸',en:'Ceramic dripper with 40 filters'},{zh:'适合 1–2 人份',en:'Brews one or two cups'}],
  plan:[500,.9,4,65,24,5,12,8,65,30,3,25]},
 {id:'mug', cat:'kitchen', shop:'greenstem', price:24, image:'assets/products/mug.svg',
  name:{zh:'手作粗陶马克杯 350 ml',en:'Hand-thrown stoneware mug, 350 ml'},
  tags:[S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r7,
  specs:[{zh:'每只釉色略有不同',en:'Each glaze varies slightly'},{zh:'可进洗碗机和微波炉',en:'Dishwasher and microwave safe'},{zh:'加厚杯壁，保温更久',en:'Thick walls keep drinks warm longer'}],
  plan:[200,.7,3.5,24,8,5,6,4,60,0,2,25]},
 {id:'planter', cat:'home', shop:'greenstem', price:32, image:'assets/products/planter.svg',
  name:{zh:'陶瓷自吸水花盆 · 中号',en:'Self-watering ceramic planter, medium'},
  tags:[S.free], ship:{zh:'3–6 天送达',en:'Arrives in 3–6 days'}, returns:S.r7,
  specs:[{zh:'内胆储水，约两周浇一次',en:'Reservoir lasts about two weeks'},{zh:'口径 16 cm',en:'16 cm opening'},{zh:'哑光釉面，三色可选',en:'Matte glaze in three colours'}],
  plan:[200,.7,3,32,12,5,8,6,60,0,2,25]},
 {id:'backpack', cat:'outdoor', shop:'ridgeline', price:72, image:'assets/products/backpack.svg',
  name:{zh:'通勤防泼水背包 22L',en:'Water-resistant commuter backpack, 22 L'},
  tags:[S.free,S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r15,
  specs:[{zh:'独立 16 英寸电脑仓',en:'Padded 16-inch laptop sleeve'},{zh:'防泼水面料与拉链',en:'Water-resistant fabric and zips'},{zh:'背面防盗口袋',en:'Hidden back pocket'}],
  plan:[400,1,2.5,72,28,5,9,8,65,0,2,25]},
 {id:'lantern', cat:'outdoor', shop:'ridgeline', price:34, image:'assets/products/lantern.svg',
  name:{zh:'露营充电营灯 · 可当充电宝',en:'Rechargeable camp lantern and power bank'},
  tags:[S.free], ship:{zh:'3–5 天送达',en:'Arrives in 3–5 days'}, returns:S.r15,
  specs:[{zh:'最长 40 小时照明',en:'Up to 40 hours of light'},{zh:'5200 mAh，可为手机充电',en:'5200 mAh, charges a phone'},{zh:'IPX4 防水',en:'IPX4 splash resistant'}],
  plan:[250,.7,3,34,13,5,6,5,65,0,2,25]},
 {id:'bottle', cat:'outdoor', shop:'ridgeline', price:28, image:'assets/products/bottle.svg',
  name:{zh:'双层保温水壶 750 ml',en:'Insulated water bottle, 750 ml'},
  tags:[S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r15,
  specs:[{zh:'保冷 24 小时，保温 12 小时',en:'Cold for 24 hours, hot for 12'},{zh:'316 不锈钢内胆',en:'316 stainless steel interior'},{zh:'防漏提手盖',en:'Leak-proof loop lid'}],
  plan:[200,.6,3.2,28,9,5,5,4,60,0,1,25]},
 {id:'notebook', cat:'stationery', shop:'littlegrain', price:18, image:'assets/products/notebook.svg',
  name:{zh:'A5 点阵笔记本 · 3 本装',en:'A5 dot-grid notebooks, pack of 3'},
  tags:[S.next], ship:{zh:'2–4 天送达',en:'Arrives in 2–4 days'}, returns:S.r7,
  specs:[{zh:'100 g 纸，钢笔不洇',en:'100 gsm paper, fountain-pen friendly'},{zh:'每本 96 页，可平摊',en:'96 pages each, lies flat'},{zh:'三色布面封皮',en:'Three cloth cover colours'}],
  plan:[150,.5,3.5,18,6,5,4,3,65,0,1,25]},
 {id:'template', cat:'digital', shop:'workshop', price:19, image:'assets/products/template.svg',
  name:{zh:'小店经营表格模板套装',en:'Small-shop operations spreadsheet kit'},
  tags:[S.instant], ship:{zh:'付款后即时下载',en:'Download right after checkout'}, returns:S.rDigital,
  specs:[{zh:'库存、订单、广告花费三张表',en:'Inventory, orders and ad-spend sheets'},{zh:'支持 Excel 与 Google 表格',en:'Works in Excel and Google Sheets'},{zh:'含填写示例',en:'Includes worked examples'}],
  plan:[150,.6,3,19,0,12,4,0,75,0,2,25]},
 {id:'video', cat:'services', shop:'foundry', price:400, image:'assets/products/video.svg',
  name:{zh:'工业产品短片拍摄 · 试单',en:'Industrial product video shoot, pilot package'},
  tags:[S.booking], ship:{zh:'拍摄后 7 天交片',en:'Delivered 7 days after the shoot'}, returns:S.rService,
  specs:[{zh:'半天现场拍摄',en:'Half-day on-site shoot'},{zh:'60 秒成片 + 3 条短视频切片',en:'60-second film plus three short cuts'},{zh:'含两轮修改',en:'Two rounds of revisions'}],
  plan:[300,1.5,2,400,100,10,5,10,70,0,4,37.5]}
];

const findProduct = id => catalog.find(p => p.id === id);
const priceText = n => n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n%1?2:0});
const pageLink = (path, params = {}) => {
 const url = new URL(path, location.href);
 const lang = new URLSearchParams(location.search).get('lang');
 if (lang) url.searchParams.set('lang', lang);
 for (const [k,v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
 return url.pathname.split('/').pop() + url.search;
};

/* Buyer comparison list, shared by the market and product pages. */
const compareKey = 'vtl-compare-v1';
const compareMax = 3;
function compareList(){
 try { const v = JSON.parse(localStorage.getItem(compareKey) || '[]'); return Array.isArray(v) ? v.filter(findProduct).slice(0,compareMax) : []; }
 catch { return []; }
}
function setCompare(list){ try { localStorage.setItem(compareKey, JSON.stringify(list)); } catch {} }

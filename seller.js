'use strict';
/* Seller backend: pick the product being promoted and prefill the calculator with its plan. */
const sellerProduct = findProduct(new URLSearchParams(location.search).get('product'));
const productPlan = sellerProduct ? sellerProduct.plan : null;
(() => {
 const pick = document.getElementById('s-product');
 pick.add(new Option(t('— 选择要推广的商品 —'), ''));
 for (const p of catalog) pick.add(new Option(L(p.name) + ' · ' + priceText(p.price), p.id, false, p === sellerProduct));
 pick.onchange = () => { location.href = pageLink('seller.html', {product: pick.value}); };
 if (!sellerProduct) return;
 const img = document.getElementById('s-img');
 img.src = sellerProduct.image; img.alt = L(sellerProduct.name); img.classList.add('on');
 document.getElementById('s-name').textContent = L(sellerProduct.name);
 const meta = document.getElementById('s-meta');
 meta.append(L(shops[sellerProduct.shop]) + ' · ' + t('售价 ') + priceText(sellerProduct.price) + ' · ');
 const back = document.createElement('a'); back.href = pageLink('product.html', {id: sellerProduct.id}); back.textContent = t('查看买家页面');
 meta.append(back);
 const preset = document.getElementById('preset');
 preset.insertBefore(new Option(t('本商品参数（示例）'), 'product', true, true), preset.firstChild);
 preset.selectedIndex = 0;
})();

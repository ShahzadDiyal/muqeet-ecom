
export type Colour = { name: string; hex: string };
// Per-size pricing: each size has its own price (and optional per-size stock).
// Seed data uses plain strings; the seed script and normalizeProduct() convert
// them to SizeOption objects at the product's base price — no invented prices.
export type SizeOption = { label: string; price: number; stock?: number };
export type Product = {
  id: string; slug: string; name: string; category: string; subCategory: string;
  price: number; compareAt?: number; badge?: string; rating: number; reviews: number;
  colours: Colour[]; sizes: (string | SizeOption)[]; fabric: string; length: string; width: string; season: string;
  description: string; features: string[]; images: string[]; stock: number; section: string;
  shippingInfo?: string; returnInfo?: string; // per-product override; empty = use the standard store text
};
export function getSizeLabel(s: string | SizeOption): string { return typeof s === 'string' ? s : s.label; }
export function getSizePrice(product: Product, label: string): number {
  const found = (product.sizes || []).find((s) => getSizeLabel(s) === label);
  if (found && typeof found !== 'string' && typeof found.price === 'number') return found.price;
  return product.price;
}
export function getSizeStock(product: Product, label: string): number | undefined {
  const found = (product.sizes || []).find((s) => getSizeLabel(s) === label);
  if (found && typeof found !== 'string' && typeof found.stock === 'number') return found.stock;
  return undefined;
}
export function toSizeOptions(sizes: (string | SizeOption)[], basePrice: number, baseStock: number): SizeOption[] {
  if (!Array.isArray(sizes) || !sizes.length) return [{ label: 'One Size', price: basePrice, stock: baseStock }];
  return sizes.map((s) => typeof s === 'string'
    ? { label: s, price: basePrice, stock: baseStock }
    : { label: s.label, price: typeof s.price === 'number' ? s.price : basePrice, stock: typeof s.stock === 'number' ? s.stock : baseStock });
}
const u = (id: string) => `https://images.unsplash.com/${id}?q=80&w=900&auto=format&fit=crop`;
export const IMG = {
  kurta1: u('photo-1598033129183-c4f50c736f10'), kurta2: u('photo-1611312449408-fcece27cdbb7'),
  suit1: u('photo-1594938298603-c8148c4dae35'), suit2: u('photo-1507679799987-c73779587ccf'),
  shirt1: u('photo-1596755094514-f87e34085b2c'), shirt2: u('photo-1602810318383-e386cc2a3ccf'),
  tee: u('photo-1521572163474-6864f9cf17ab'), jacket: u('photo-1591047139829-d91aecb6caea'),
  dress1: u('photo-1595777457583-95e059d581b8'), dress2: u('photo-1515886657613-9f3515b0c78f'),
  dress3: u('photo-1529139574466-a303027c1d8b'), dress4: u('photo-1509631179647-0177331693ae'),
  fabric: u('photo-1558769132-cb1aea458c5e'), rack: u('photo-1445205170230-053b83016050'),
  store: u('photo-1441986300917-64674bd600d8'), shop: u('photo-1483985988355-763728e1935b'),
  perfume1: u('photo-1541643600914-78b084683601'), perfume2: u('photo-1594035910387-fea47794261f'),
  perfume3: u('photo-1610652492500-ded49ceeb378'), bag1: u('photo-1548036328-c9fa89d128fa'),
  bag2: u('photo-1584917865442-de89df76afd3'), bag3: u('photo-1590874103328-eac38a683ce7'),
  jewel1: u('photo-1515562141207-7a88fb7ce338'), jewel2: u('photo-1611591437281-460bfbe1220a'),
  jewel3: u('photo-1605100804763-247f67b3557e'), kid1: u('photo-1503919545889-aef636e10ad4'),
  kid2: u('photo-1519238263530-99bdd11df2ea'), kid3: u('photo-1471286174890-9c112ffca5b4'),
  coord1: u('photo-1523381210434-271e8be1f52b'), coord2: u('photo-1576566588028-4147f3842f27'),
  formal: u('photo-1603252109303-2751441dd157'), shawl: u('photo-1528459801416-a9e53bbf4e17'),
  cap: u('photo-1583743814966-8936f5b7be1a'),
};
const C = (name: string, hex: string): Colour => ({ name, hex });
const BLACK = C('Black', '#111111'), WHITE = C('White', '#f5f5f0'), NAVY = C('Navy', '#1e2a4a'),
  BEIGE = C('Beige', '#d9c7a7'), GREY = C('Grey', '#9a9a9a'), MAROON = C('Maroon', '#6b1f2a'),
  GREEN = C('Olive Green', '#5a6b3f'), BLUE = C('Sky Blue', '#7fb3d5'), BROWN = C('Brown', '#7a4a2b'),
  GOLD = C('Gold', '#b9975b'), PINK = C('Pink', '#e8b4b8'), CREAM = C('Cream', '#f3ead8');

export const PRODUCTS: Product[] = [
  { id:'p01', slug:'mens-winter-kurta-ivory', name:"Men's Winter Kurta — Ivory", category:'men', subCategory:'Kurtas', price:6990, compareAt:8990, badge:'SALE', rating:4.8, reviews:124, colours:[WHITE,BEIGE,NAVY], sizes:['S','M','L','XL','XXL'], fabric:'Blended Wool', length:'4.5 Meters', width:'54 Inches', season:'Winter', description:'A classic winter kurta in a soft blended wool fabric. Clean collar, straight cut and a comfortable fit for daily and formal wear.', features:['Soft blended wool','Straight fit','Button placket','Machine washable'], images:[IMG.kurta1,IMG.shirt1,IMG.fabric], stock:24, section:'trending' },
  { id:'p02', slug:'mens-unstitched-wash-wear-navy', name:"Men's Unstitched Wash & Wear — Navy", category:'men', subCategory:'Unstitched', price:4950, compareAt:5950, badge:'SALE', rating:4.7, reviews:210, colours:[NAVY,BLACK,GREY,WHITE], sizes:['4.5M','5M'], fabric:'Wash & Wear', length:'4.5 Meters', width:'54 Inches', season:'All Season', description:'Premium wash & wear unstitched fabric. Wrinkle-free, breathable and easy to stitch into a shalwar kameez or kurta.', features:['Wrinkle-free finish','Breathable weave','Colour-fast dye','4.5m cutting'], images:[IMG.fabric,IMG.rack,IMG.kurta2], stock:60, section:'unstitched' },
  { id:'p03', slug:'mens-unstitched-cotton-sky', name:"Men's Unstitched Cotton — Sky Blue", category:'men', subCategory:'Unstitched', price:5750, rating:4.9, reviews:98, colours:[BLUE,WHITE,BEIGE], sizes:['4.5M','5M','5.5M'], fabric:'100% Cotton', length:'4.5 Meters', width:'54 Inches', season:'Summer', description:'Soft long-staple cotton with a smooth hand feel. Ideal for summer shalwar kameez.', features:['100% cotton','Soft finish','Breathable','Summer weight'], images:[IMG.fabric,IMG.shawl,IMG.kurta1], stock:42, section:'unstitched' },
  { id:'p04', slug:'mens-formal-suit-charcoal', name:"Men's Formal Suit — Charcoal", category:'men', subCategory:'Formals', price:21990, compareAt:25990, badge:'NEW IN', rating:4.9, reviews:56, colours:[BLACK,GREY,NAVY], sizes:['40','42','44','46'], fabric:'Wool Blend Suiting', length:'Ready to Wear', width:'—', season:'Winter', description:'A sharp two-piece formal suit with a tailored jacket and flat-front trousers. Made for weddings and formal occasions.', features:['Tailored fit','Two-piece set','Wool blend','Fully lined jacket'], images:[IMG.suit1,IMG.suit2,IMG.formal], stock:12, section:'trending' },
  { id:'p05', slug:'mens-coord-set-olive', name:"Men's Co-Ord Set — Olive", category:'men', subCategory:'Co-Ords', price:8990, rating:4.6, reviews:73, colours:[GREEN,BLACK,BEIGE], sizes:['S','M','L','XL'], fabric:'Cotton Twill', length:'Ready to Wear', width:'—', season:'All Season', description:'A relaxed co-ord set — shirt and trouser in matching olive cotton twill. Easy, modern and comfortable.', features:['Matching set','Relaxed fit','Cotton twill','Side pockets'], images:[IMG.coord1,IMG.tee,IMG.shirt2], stock:30, section:'new' },
  { id:'p06', slug:'mens-kurta-maroon-embroidered', name:"Men's Embroidered Kurta — Maroon", category:'men', subCategory:'Kurtas', price:10990, badge:'NEW IN', rating:4.8, reviews:41, colours:[MAROON,NAVY,BLACK], sizes:['S','M','L','XL'], fabric:'Cotton Silk', length:'Ready to Wear', width:'—', season:'Festive', description:'Festive kurta with subtle collar embroidery, in a rich maroon cotton-silk fabric.', features:['Collar embroidery','Cotton silk','Festive wear','Straight cut'], images:[IMG.kurta2,IMG.kurta1,IMG.suit2], stock:18, section:'trending' },
  { id:'p07', slug:'mens-winter-shawl-grey', name:"Men's Winter Shawl — Grey", category:'men', subCategory:'Accessories', price:4990, rating:4.7, reviews:88, colours:[GREY,BLACK,BROWN], sizes:['One Size'], fabric:'Wool Shawl', length:'2.75 Meters', width:'54 Inches', season:'Winter', description:'A warm, soft wool shawl with a fine woven border. A winter essential.', features:['Pure wool feel','Woven border','Warm & soft','2.75m length'], images:[IMG.shawl,IMG.fabric,IMG.jacket], stock:35, section:'accessories' },
  { id:'p08', slug:'mens-casual-shirt-white', name:"Men's Casual Shirt — White", category:'men', subCategory:'Ready to Wear', price:3990, compareAt:4990, badge:'SALE', rating:4.5, reviews:167, colours:[WHITE,BLUE,BLACK], sizes:['S','M','L','XL','XXL'], fabric:'Cotton', length:'Ready to Wear', width:'—', season:'Summer', description:'A clean everyday cotton shirt with a regular fit and button-down collar.', features:['100% cotton','Regular fit','Button-down collar','Easy iron'], images:[IMG.shirt1,IMG.shirt2,IMG.tee], stock:50, section:'new' },
  { id:'p09', slug:'womens-unstitched-3pc-floral', name:"Women's Unstitched 3Pc — Floral Print", category:'women', subCategory:'Unstitched', price:8990, compareAt:10990, badge:'SALE', rating:4.8, reviews:203, colours:[PINK,CREAM,BLUE], sizes:['3Pc Set'], fabric:'Lawn', length:'Shirt 2.5m, Dupatta 2.5m', width:'—', season:'Summer', description:'A fresh floral 3-piece lawn suit — printed shirt, dyed trouser and a printed dupatta.', features:['Printed lawn shirt','Printed dupatta','Dyed trouser','3-piece set'], images:[IMG.dress1,IMG.dress3,IMG.fabric], stock:28, section:'unstitched' },
  { id:'p10', slug:'womens-unstitched-2pc-beige', name:"Women's Unstitched 2Pc — Beige", category:'women', subCategory:'Unstitched', price:6490, rating:4.7, reviews:142, colours:[BEIGE,CREAM,PINK], sizes:['2Pc Set'], fabric:'Cambric', length:'Shirt 2.5m', width:'—', season:'Winter', description:'A soft cambric 2-piece with a printed shirt and dyed trouser — simple and elegant.', features:['Cambric fabric','Printed shirt','Dyed trouser','2-piece set'], images:[IMG.dress2,IMG.dress4,IMG.dress1], stock:33, section:'unstitched' },
  { id:'p11', slug:'womens-ready-to-wear-kurti', name:"Women's Ready to Wear Kurti — Teal", category:'women', subCategory:'Ready to Wear', price:5990, badge:'NEW IN', rating:4.6, reviews:91, colours:[GREEN,BLUE,PINK], sizes:['XS','S','M','L','XL'], fabric:'Lawn', length:'Ready to Wear', width:'—', season:'Summer', description:'A ready-to-wear printed kurti with a flattering straight cut and side slits.', features:['Ready to wear','Straight cut','Printed lawn','Side slits'], images:[IMG.dress3,IMG.dress2,IMG.shop], stock:26, section:'new' },
  { id:'p12', slug:'womens-formal-dress-gold', name:"Women's Formal Dress — Gold", category:'women', subCategory:'Formals', price:18990, rating:4.9, reviews:34, colours:[GOLD,BEIGE,MAROON], sizes:['S','M','L'], fabric:'Chiffon', length:'Ready to Wear', width:'—', season:'Festive', description:'An elegant formal chiffon dress with delicate embellishment — made for evening occasions.', features:['Chiffon fabric','Embellished','Lined','Festive wear'], images:[IMG.dress4,IMG.dress1,IMG.jewel1], stock:9, section:'trending' },
  { id:'p13', slug:'womens-coord-set-cream', name:"Women's Co-Ord Set — Cream", category:'women', subCategory:'Co-Ords', price:7990, rating:4.7, reviews:64, colours:[CREAM,BEIGE,PINK], sizes:['XS','S','M','L'], fabric:'Linen Blend', length:'Ready to Wear', width:'—', season:'All Season', description:'A matching linen-blend co-ord set — relaxed shirt and wide-leg trouser in soft cream.', features:['Matching set','Linen blend','Wide-leg trouser','Relaxed fit'], images:[IMG.dress2,IMG.coord2,IMG.dress3], stock:21, section:'new' },
  { id:'p14', slug:'womens-shawl-printed', name:"Women's Printed Shawl", category:'women', subCategory:'Accessories', price:3490, rating:4.6, reviews:77, colours:[PINK,BLUE,CREAM], sizes:['One Size'], fabric:'Wool Blend', length:'2.5 Meters', width:'—', season:'Winter', description:'A soft printed shawl in warm winter tones — light, warm and easy to style.', features:['Soft wool blend','Printed','Warm','2.5m length'], images:[IMG.shawl,IMG.dress4,IMG.fabric], stock:40, section:'accessories' },
  { id:'p15', slug:'kids-kurta-blue', name:"Kids Kurta — Blue", category:'kids', subCategory:'Kurtas', price:2990, compareAt:3990, badge:'SALE', rating:4.8, reviews:112, colours:[BLUE,WHITE,GREEN], sizes:['2-3Y','4-5Y','6-7Y','8-9Y'], fabric:'Cotton', length:'Ready to Wear', width:'—', season:'All Season', description:'A comfortable cotton kurta for kids — soft, breathable and easy to wear.', features:['Soft cotton','Comfortable fit','Easy wash','Kids sizes'], images:[IMG.kid1,IMG.kid2,IMG.kid3], stock:45, section:'new' },
  { id:'p16', slug:'kids-formal-suit-navy', name:"Kids Formal Suit — Navy", category:'kids', subCategory:'Formals', price:6990, badge:'NEW IN', rating:4.9, reviews:48, colours:[NAVY,BLACK,GREY], sizes:['4-5Y','6-7Y','8-9Y','10-11Y'], fabric:'Suiting', length:'Ready to Wear', width:'—', season:'Festive', description:'A smart little formal suit — jacket, waistcoat and trouser in navy suiting.', features:['3-piece set','Jacket + waistcoat','Festive wear','Comfortable lining'], images:[IMG.kid2,IMG.kid1,IMG.suit2], stock:15, section:'trending' },
  { id:'p17', slug:'kids-coord-set-pink', name:"Kids Co-Ord Set — Pink", category:'kids', subCategory:'Co-Ords', price:3490, rating:4.6, reviews:59, colours:[PINK,CREAM,BLUE], sizes:['2-3Y','4-5Y','6-7Y'], fabric:'Cotton', length:'Ready to Wear', width:'—', season:'Summer', description:'A playful matching co-ord set for kids — soft cotton top and shorts.', features:['Matching set','Soft cotton','Play-friendly','Summer weight'], images:[IMG.kid3,IMG.kid1,IMG.coord2], stock:38, section:'new' },
  { id:'p18', slug:'fragrance-oud-royal-100ml', name:'Fragrance — Oud Royal 100ml', category:'fragrances', subCategory:'Fragrances', price:8990, compareAt:10990, badge:'SALE', rating:4.9, reviews:231, colours:[BROWN,GOLD], sizes:['100ml'], fabric:'Eau de Parfum', length:'100ml', width:'—', season:'All Season', description:'A rich oud fragrance with warm amber and woody notes. Long-lasting and bold.', features:['Eau de Parfum','Oud & amber','Long-lasting','100ml bottle'], images:[IMG.perfume1,IMG.perfume2,IMG.perfume3], stock:55, section:'trending' },
  { id:'p19', slug:'fragrance-fresh-citrus-50ml', name:'Fragrance — Fresh Citrus 50ml', category:'fragrances', subCategory:'Fragrances', price:4990, rating:4.7, reviews:143, colours:[BLUE,WHITE], sizes:['50ml'], fabric:'Eau de Toilette', length:'50ml', width:'—', season:'Summer', description:'A fresh citrus fragrance — light, clean and made for daily wear.', features:['Citrus notes','Daily wear','Eau de Toilette','50ml bottle'], images:[IMG.perfume2,IMG.perfume1,IMG.perfume3], stock:70, section:'new' },
  { id:'p20', slug:'fragrance-rose-musk-100ml', name:'Fragrance — Rose Musk 100ml', category:'fragrances', subCategory:'Fragrances', price:7490, rating:4.8, reviews:96, colours:[PINK,GOLD], sizes:['100ml'], fabric:'Eau de Parfum', length:'100ml', width:'—', season:'All Season', description:'A soft rose and musk fragrance — gentle, elegant and long-lasting.', features:['Rose & musk','Elegant','Long-lasting','100ml bottle'], images:[IMG.perfume3,IMG.perfume2,IMG.perfume1], stock:44, section:'new' },
  { id:'p21', slug:'handbag-leather-tan', name:'Leather Handbag — Tan', category:'accessories', subCategory:'Bags', price:12990, badge:'NEW IN', rating:4.8, reviews:67, colours:[BROWN,BLACK,BEIGE], sizes:['One Size'], fabric:'Leather', length:'—', width:'—', season:'All Season', description:'A structured leather handbag in warm tan — spacious, durable and timeless.', features:['Genuine leather feel','Structured','Inner zip pocket','Adjustable strap'], images:[IMG.bag1,IMG.bag2,IMG.bag3], stock:16, section:'accessories' },
  { id:'p22', slug:'handbag-shoulder-black', name:'Shoulder Bag — Black', category:'accessories', subCategory:'Bags', price:8990, compareAt:10990, badge:'SALE', rating:4.7, reviews:84, colours:[BLACK,BROWN], sizes:['One Size'], fabric:'Leather', length:'—', width:'—', season:'All Season', description:'A sleek black shoulder bag for everyday use — light and practical.', features:['Lightweight','Shoulder strap','Multiple pockets','Everyday use'], images:[IMG.bag2,IMG.bag1,IMG.bag3], stock:22, section:'accessories' },
  { id:'p23', slug:'gold-plated-necklace-set', name:'Gold-Plated Necklace Set', category:'accessories', subCategory:'Jewelry', price:6990, rating:4.9, reviews:52, colours:[GOLD], sizes:['One Size'], fabric:'Gold-plated', length:'—', width:'—', season:'All Season', description:'A delicate gold-plated necklace set with matching earrings — made for festive looks.', features:['Gold-plated','Necklace + earrings','Festive','Gift box included'], images:[IMG.jewel1,IMG.jewel2,IMG.jewel3], stock:19, section:'accessories' },
  { id:'p24', slug:'pearl-earrings-set', name:'Pearl Earrings Set', category:'accessories', subCategory:'Jewelry', price:2990, rating:4.6, reviews:71, colours:[WHITE,GOLD], sizes:['One Size'], fabric:'Pearl', length:'—', width:'—', season:'All Season', description:'Classic pearl stud earrings — simple, elegant and easy to wear daily.', features:['Pearl studs','Hypoallergenic','Gift box','Daily wear'], images:[IMG.jewel3,IMG.jewel1,IMG.jewel2], stock:48, section:'accessories' },
  { id:'p25', slug:'mens-unstitched-boski-cream', name:"Men's Unstitched Boski — Cream", category:'men', subCategory:'Unstitched', price:11990, rating:4.9, reviews:187, colours:[CREAM,WHITE,BEIGE], sizes:['4.5M','5M'], fabric:'Boski', length:'4.5 Meters', width:'54 Inches', season:'All Season', description:'Premium boski unstitched fabric with a smooth shine and a soft fall — a classic choice.', features:['Premium boski','Smooth shine','Soft fall','4.5m cutting'], images:[IMG.fabric,IMG.kurta1,IMG.shawl], stock:31, section:'unstitched' },
  { id:'p26', slug:'mens-winter-jacket-brown', name:"Men's Winter Jacket — Brown", category:'men', subCategory:'Ready to Wear', price:14990, compareAt:17990, badge:'SALE', rating:4.7, reviews:63, colours:[BROWN,BLACK,GREY], sizes:['S','M','L','XL'], fabric:'Wool Blend', length:'Ready to Wear', width:'—', season:'Winter', description:'A warm winter jacket with a quilted lining and a clean, modern cut.', features:['Quilted lining','Warm','Modern cut','Zip pockets'], images:[IMG.jacket,IMG.suit1,IMG.formal], stock:14, section:'trending' },
  { id:'p27', slug:'womens-unstitched-3pc-embroidered', name:"Women's Unstitched 3Pc — Embroidered", category:'women', subCategory:'Unstitched', price:14990, badge:'NEW IN', rating:4.9, reviews:45, colours:[MAROON,GOLD,CREAM], sizes:['3Pc Set'], fabric:'Chiffon', length:'Shirt 2.5m, Dupatta 2.5m', width:'—', season:'Festive', description:'An embroidered 3-piece chiffon suit — shirt, trouser and a bordered dupatta.', features:['Embroidered shirt','Bordered dupatta','Dyed trouser','3-piece set'], images:[IMG.dress4,IMG.dress2,IMG.jewel1], stock:11, section:'unstitched' },
  { id:'p28', slug:'mens-prayer-cap-white', name:"Men's Prayer Cap — White", category:'men', subCategory:'Accessories', price:1950, rating:4.6, reviews:154, colours:[WHITE,CREAM,BLACK], sizes:['One Size'], fabric:'Cotton', length:'—', width:'—', season:'All Season', description:'A neat cotton prayer cap with a comfortable fit and fine stitching.', features:['Cotton','Fine stitching','Comfortable fit','One size'], images:[IMG.cap,IMG.kurta1,IMG.fabric], stock:90, section:'accessories' },
  { id:'p29', slug:'womens-handbag-cream', name:'Handbag — Cream', category:'accessories', subCategory:'Bags', price:10990, rating:4.7, reviews:39, colours:[CREAM,BEIGE,PINK], sizes:['One Size'], fabric:'Leather', length:'—', width:'—', season:'All Season', description:'A soft cream handbag with gold hardware — elegant and practical.', features:['Gold hardware','Inner pockets','Adjustable strap','Cream leather'], images:[IMG.bag3,IMG.bag2,IMG.bag1], stock:13, section:'accessories' },
  { id:'p30', slug:'mens-coord-set-black', name:"Men's Co-Ord Set — Black", category:'men', subCategory:'Co-Ords', price:9990, badge:'NEW IN', rating:4.7, reviews:58, colours:[BLACK,GREY,NAVY], sizes:['S','M','L','XL'], fabric:'Cotton Blend', length:'Ready to Wear', width:'—', season:'All Season', description:'A black co-ord set — matching shirt and trouser in a soft cotton blend.', features:['Matching set','Cotton blend','Relaxed fit','All-season'], images:[IMG.coord2,IMG.shirt1,IMG.tee], stock:27, section:'new' },
];
export const CATEGORIES = [
  { slug:'new-in', name:'New In', image: IMG.dress3, desc:'Latest arrivals' },
  { slug:'men', name:'Men', image: IMG.kurta1, desc:'Kurtas, Unstitched & Formals' },
  { slug:'women', name:'Women', image: IMG.dress1, desc:'Unstitched, Ready to Wear & Formals' },
  { slug:'kids', name:'Kids', image: IMG.kid1, desc:'Kurtas, Formals & Co-Ords' },
  { slug:'fragrances', name:'Fragrances', image: IMG.perfume1, desc:'Oud, Citrus & Musk' },
  { slug:'accessories', name:'Accessories', image: IMG.bag1, desc:'Bags, Jewelry & Shawls' },
  { slug:'sale', name:'Sale', image: IMG.shop, desc:'Up to 30% off' },
];
export const NAV = [
  { label:'New In', href:'/collections/new-in' },
  { label:'Men', href:'/collections/men', mega:[['Unstitched','/collections/men?sub=Unstitched'],['Ready to Wear','/collections/men?sub=Ready to Wear'],['Kurtas','/collections/men?sub=Kurtas'],['Co-Ords','/collections/men?sub=Co-Ords'],['Formals','/collections/men?sub=Formals'],['Winter Collection','/collections/men?sub=Accessories']] },
  { label:'Women', href:'/collections/women', mega:[['Unstitched 2Pc','/collections/women?sub=Unstitched'],['Unstitched 3Pc','/collections/women?sub=Unstitched'],['Ready to Wear','/collections/women?sub=Ready to Wear'],['Co-Ords','/collections/women?sub=Co-Ords'],['Formals','/collections/women?sub=Formals'],['Accessories','/collections/women?sub=Accessories']] },
  { label:'Kids', href:'/collections/kids' },
  { label:'Fragrances', href:'/collections/fragrances' },
  { label:'Accessories', href:'/collections/accessories' },
  { label:'Sale', href:'/collections/sale' },
];
export const STORES = [
  { city:'Lahore', name:'MuqeetEcom Flagship — DHA', address:'Main Boulevard, DHA Phase 5, Lahore', phone:'042 111 000 111' },
  { city:'Karachi', name:'MuqeetEcom — Clifton', address:'Dolmen Mall, Clifton, Karachi', phone:'021 111 000 111' },
  { city:'Islamabad', name:'MuqeetEcom — Centaurus', address:'Centaurus Mall, F-8, Islamabad', phone:'051 111 000 111' },
  { city:'Faisalabad', name:'MuqeetEcom — Kohinoor', address:'Kohinoor One, Jaranwala Road, Faisalabad', phone:'041 111 000 111' },
];
export const formatPKR = (n: number) => 'Rs. ' + n.toLocaleString('en-PK');
export function getProduct(slug: string) { return PRODUCTS.find(p => p.slug === slug); }

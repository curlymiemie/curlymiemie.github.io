// 暱稱過濾。不適合的暱稱會換成「玩家」。要加字就加在這裡，再重新部署。
const ANY = ['幹你','幹妳','幹您','幹恁','幹林','干你娘','操你','操妳','草泥馬','肏','屌你','機掰','雞掰','機八','雞八','雞巴','鸡巴','婊子','賤人','贱人','賤貨','王八蛋','他媽的','他妈的','你媽的','去死','傻逼','煞筆','屄','強姦','强奸','強暴','妓女','娼','智障','支那','陰莖','阴茎','陰道','阴道','做愛','做爱','淫','ㄍㄋㄋ','死ね','殺す','ちんこ','チンコ','まんこ','マンコ','セックス','fuck','bitch','nigger','nigga','faggot','motherf'];
const WHOLE = ['幹','操','屌','fuk','shit','dick','cock','cunt','pussy','sex','porn','rape','slut','whore','wtf','cnm','nmsl'];
const flat = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const any = ANY.map(flat);
export const BLANK = '玩家', MAX_NAME = 10;
export function badName(s) {
  const f = flat(s), t = s.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u);
  return any.some(w => f.includes(w)) || WHOLE.some(w => f === w || t.includes(w));
}
export function cleanName(v) { // 去掉看不見的字、限制長度
  const s = [...String(v ?? '').normalize('NFC').replace(/[\p{C}\p{M}\u115f\u1160\u3164]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, MAX_NAME).join('');
  return s || BLANK;
}

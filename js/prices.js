// Z-175 e: ceny podle nové ekonomiky (mince hlavně za učení). Zvířata v zoo malé / střední / velké 50 / 100 / 200 🪙,
// ostatní ceny (nábytek, obývák, obchod pro mazlíčka, oblečení, farma, doprava, výzdoba) ve stejném poměru 5 : 3,
// zaokrouhlené na 5. Data v content/ zůstávají v původních číslech; přepočte se jednou po načtení.
const PRICE_X = 5 / 3;
const pxUp = (p) => (p > 0 ? Math.max(5, Math.round((p * PRICE_X) / 5) * 5) : p);
(function pricesUp() {
  const up = (o, k = "price") => o && typeof o[k] === "number" && (o[k] = pxUp(o[k]));
  ECO.ZOO.SIZE.S.price = 50;
  ECO.ZOO.SIZE.M.price = 100;
  ECO.ZOO.SIZE.L.price = 200;
  Object.values(FURN).forEach((f) => up(f));
  Object.values(GOODS).forEach((g) => up(g));
  PETSHOP.forEach((x) => up(x));
  SHOPCLO.forEach((x) => up(x));
  Object.values(ROOMKIT).forEach(
    (R) => R.price && Object.keys(R.price).forEach((k) => up(R.price, k)),
  );
  Object.values(ECO.FARM.ANIM).forEach((a) => (up(a), up(a, "feed")));
  Object.values(ECO.FARM.TIER).forEach((t) => up(t, "seed"));
  ECO.TRANS.forEach((t) => up(t));
  Object.values(ECO.DECO).forEach((d) => up(d));
  up(COST, "pet");
  up(COST, "shop");
})();
// Z-175 g: když mince chybí, říct kolik a jak je rychle získat
const shortTxt = (price) => {
  const n = Math.ceil(price - C().coins);
  return `Ještě ${n} 🪙 – zítra, nebo hned za lekci navíc 📚`;
};

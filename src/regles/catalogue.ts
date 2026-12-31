/** Contenus fixes repris de la première version. */
export interface Plat { id: string; nom: string; moments: string; ingredients: string }
export const PLATS: Plat[] = [
 {
  "id": "ms",
  "nom": "Msemen et miel",
  "moments": "p",
  "ingredients": "Msemen, miel"
 },
 {
  "id": "pc",
  "nom": "Pancakes fraise",
  "moments": "p",
  "ingredients": "Farine, œufs, lait, fraises"
 },
 {
  "id": "oa",
  "nom": "Porridge banane",
  "moments": "p",
  "ingredients": "Flocons d'avoine, lait, bananes"
 },
 {
  "id": "av",
  "nom": "Toast avocat",
  "moments": "p",
  "ingredients": "Pain, avocats, œufs"
 },
 {
  "id": "ya",
  "nom": "Yaourt et granola",
  "moments": "p",
  "ingredients": "Yaourt, granola, myrtilles"
 },
 {
  "id": "ch",
  "nom": "Chorba",
  "moments": "ms",
  "ingredients": "Frik, tomates, pois chiches, coriandre"
 },
 {
  "id": "co",
  "nom": "Couscous",
  "moments": "ms",
  "ingredients": "Semoule, carottes, courgettes, pois chiches"
 },
 {
  "id": "ck",
  "nom": "Chakchouka",
  "moments": "ms",
  "ingredients": "Tomates, poivrons, œufs"
 },
 {
  "id": "sa",
  "nom": "Salade de poulet",
  "moments": "ms",
  "ingredients": "Salade, poulet, tomates"
 },
 {
  "id": "pa",
  "nom": "Pâtes crémeuses",
  "moments": "ms",
  "ingredients": "Pâtes, crème, champignons"
 },
 {
  "id": "sm",
  "nom": "Saumon et riz",
  "moments": "ms",
  "ingredients": "Saumon, riz, citron"
 },
 {
  "id": "wr",
  "nom": "Wrap falafel",
  "moments": "ms",
  "ingredients": "Tortillas, falafels, salade"
 },
 {
  "id": "le",
  "nom": "Soupe de lentilles",
  "moments": "ms",
  "ingredients": "Lentilles, carottes, oignons"
 },
 {
  "id": "pi",
  "nom": "Pizza maison",
  "moments": "ms",
  "ingredients": "Farine, tomates, mozzarella"
 },
 {
  "id": "fr",
  "nom": "Bol de fruits",
  "moments": "g",
  "ingredients": "Fraises, oranges, kiwis"
 },
 {
  "id": "sp",
  "nom": "Smoothie rose",
  "moments": "g",
  "ingredients": "Fraises, lait, bananes"
 },
 {
  "id": "ma",
  "nom": "Matcha latte",
  "moments": "g",
  "ingredients": "Matcha, lait"
 },
 {
  "id": "ck2",
  "nom": "Cookies",
  "moments": "g",
  "ingredients": "Farine, beurre, chocolat"
 }
];
export const DESSINS: Record<string, string> = {
 "mer": "<rect width=\"200\" height=\"200\" fill=\"#fbe6d6\"/><circle cx=\"130\" cy=\"78\" r=\"34\" fill=\"#fffaf0\"/><rect y=\"104\" width=\"200\" height=\"96\" fill=\"#b9cdd8\"/><path d=\"M0 122q25-10 50 0t50 0 50 0 50 0v78H0Z\" fill=\"#9db6c4\"/><path d=\"M0 152q25-10 50 0t50 0 50 0 50 0v48H0Z\" fill=\"#84a0b0\"/><path d=\"M104 108h52l-8 6h-36Z\" fill=\"#fffaf0\" opacity=\".7\"/>",
 "nuit": "<rect width=\"200\" height=\"200\" fill=\"#7f95a6\"/><circle cx=\"146\" cy=\"46\" r=\"24\" fill=\"#fdf3dc\"/><circle cx=\"156\" cy=\"40\" r=\"22\" fill=\"#7f95a6\"/><path d=\"M0 200V110h34v-26h30v46h22V68h34v52h20V92h28v40h32v68Z\" fill=\"#c9b7a5\"/><path d=\"M0 200v-52h50v-22h36v36h40v-30h34v24h40v44Z\" fill=\"#8d7767\"/><g fill=\"#fdecc2\"><path d=\"M10 160h7v9h-7zM28 160h7v9h-7zM60 138h7v9h-7zM60 158h7v9h-7zM134 146h7v9h-7zM148 168h7v9h-7zM176 168h7v9h-7zM98 82h6v8h-6zM98 102h6v8h-6z\"/></g>",
 "rose": "<rect width=\"200\" height=\"200\" fill=\"#f6ebe2\"/><path d=\"M100 200C98 150 90 130 62 104M100 200c2-52 14-70 40-92M100 200V96\" stroke=\"#97a886\" stroke-width=\"5\" fill=\"none\"/><path d=\"M84 150q-28-2-32 14 24 6 32-14Zm30 8q26-6 34 10-24 10-34-10Z\" fill=\"#97a886\"/><circle cx=\"60\" cy=\"92\" r=\"28\" fill=\"#e3aa9f\"/><path d=\"M40.400000000000006 92a19.599999999999998 19.599999999999998 0 0 1 39.199999999999996 0a15.400000000000002 15.400000000000002 0 0 1-30.800000000000004 0a10.64 10.64 0 0 1 21.28 0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"3\"/><circle cx=\"142\" cy=\"96\" r=\"26\" fill=\"#f1cfc4\"/><path d=\"M123.8 96a18.2 18.2 0 0 1 36.4 0a14.3 14.3 0 0 1-28.6 0a9.88 9.88 0 0 1 19.76 0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"3\"/><circle cx=\"100\" cy=\"68\" r=\"34\" fill=\"#cf8f84\"/><path d=\"M76.2 68a23.799999999999997 23.799999999999997 0 0 1 47.599999999999994 0a18.700000000000003 18.700000000000003 0 0 1-37.400000000000006 0a12.92 12.92 0 0 1 25.84 0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"3\"/>",
 "avion": "<rect width=\"200\" height=\"200\" fill=\"#f3ede4\"/><rect x=\"42\" y=\"18\" width=\"116\" height=\"164\" rx=\"56\" fill=\"#ddd0c0\"/><rect x=\"54\" y=\"30\" width=\"92\" height=\"140\" rx=\"45\" fill=\"#b3cbd9\"/><path d=\"M54 104c14-8 24-2 30 4 8-14 30-14 36 0 10-6 20-2 26 4v14c0 26-20 44-46 44s-46-18-46-44Z\" fill=\"#ffffff\"/><circle cx=\"116\" cy=\"66\" r=\"15\" fill=\"#fbe7b8\"/><path d=\"M54 142l58-12 34 22-14 14-40 4-32-14Z\" fill=\"#fff\"/>",
 "livres": "<rect width=\"200\" height=\"200\" fill=\"#e6dccd\"/><rect y=\"164\" width=\"200\" height=\"36\" fill=\"#c9b7a5\"/><rect x=\"34\" y=\"138\" width=\"124\" height=\"26\" rx=\"4\" fill=\"#abba9c\"/><rect x=\"46\" y=\"112\" width=\"112\" height=\"26\" rx=\"4\" fill=\"#fffaf2\"/><rect x=\"38\" y=\"86\" width=\"108\" height=\"26\" rx=\"4\" fill=\"#dfa99d\"/><path d=\"M52 138h8v26h-8zM138 112h8v26h-8zM54 86h8v26h-8z\" fill=\"#0003\"/><path d=\"M82 60h34v14a17 12 0 0 1-34 0Z\" fill=\"#fff\"/><path d=\"M116 64q12 0 10 8t-12 5\" stroke=\"#fff\" stroke-width=\"4\" fill=\"none\"/><path d=\"M92 52q-6-8 0-14t0-14M106 52q-6-8 0-14t0-14\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"3\" fill=\"none\"/>"
};
export const INVOCATIONS: [arabe: string, sens: string, source: string][] = [
 [
  "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
  "Notre Seigneur, accorde-nous le bien ici-bas et dans l'au-delà, et protège-nous du châtiment du Feu.",
  "Coran 2:201"
 ],
 [
  "رَبِّ زِدْنِي عِلْمًا",
  "Seigneur, augmente mon savoir.",
  "Coran 20:114"
 ],
 [
  "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
  "Seigneur, ouvre-moi le cœur et facilite-moi ma tâche.",
  "Coran 20:25-26"
 ],
 [
  "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
  "Dieu nous suffit, Il est le meilleur garant.",
  "Coran 3:173"
 ]
];

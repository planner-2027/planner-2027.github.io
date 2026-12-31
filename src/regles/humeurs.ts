export interface Humeur { id: string; nom: string; coul: string; dure: boolean; mot: string }
const H = (id: string, nom: string, coul: string, mot = ''): Humeur => ({ id, nom, coul, dure: !!mot, mot });
export const HUMEURS: Humeur[] = [
  H('t', 'apaisée', '#EFC4AD'), H('c', 'amoureuse', '#F393AB'), H('m', 'motivée', '#F4A680'), H('j', 'joyeuse', '#EFD090'), H('v', 'concentrée', '#B3D2B4'), H('o', 'rêveuse', '#B5BCF8'),
  H('s', 'stressée', '#C9A3F0', 'Beaucoup de choses en tête ? On garde l\'essentiel, le reste attendra demain.'),
  H('x', 'triste', '#8FB2EE', 'Tu as le droit de ne pas aller bien. Fais le minimum, et parle à quelqu\'un que tu aimes si ça pèse.'),
  H('f', 'fatiguée', '#8CCDC9', 'Ton corps demande une pause. On allège, sans culpabiliser.'),
  H('e', 'énervée', '#F58D6E', 'Pose ça deux minutes : un verre d\'eau, quelques respirations, puis une seule tâche.'),
  H('b', 'bof', '#BCC2CF', 'Une journée moyenne, ça compte aussi. Choisis une seule petite chose.'),
  H('r', 'règles', '#F07F9D', 'Vas-y doucement ces jours-ci. La version légère de tes habitudes compte pareil.'),
];
export const humeur = (id: string) => HUMEURS.find((h) => h.id === id);
export const PHRASES = ['petit pas, grand ciel', 'une chose après l\'autre', 'lentement, mais joliment', 'une vie simple, bien rangée', 'douce avec moi, d\'abord', 'du soleil dans la routine', 'respire, puis avance'];
export const DOMAINES: [string, string, string, string, string][] = [
  ['sante', 'Santé', 'Trois marches de 20 minutes cette semaine', 'Health', 'Three 20-minute walks this week'], ['mental', 'Mental', '10 minutes sans écran chaque soir', 'Mind', '10 screen-free minutes every evening'],
  ['etudes', 'Études', 'Finir le chapitre le plus urgent', 'Studies', 'Finish the most urgent chapter'], ['argent', 'Argent', 'Noter chaque dépense pendant 7 jours', 'Money', 'Write down every expense for 7 days'],
  ['amour', 'Famille', 'Appeler quelqu\'un que j\'aime', 'Family', 'Call someone I love'], ['amis', 'Amies', 'Proposer un café cette semaine', 'Friends', 'Suggest a coffee this week'],
  ['foi', 'Spiritualité', 'Un moment calme chaque matin', 'Spirituality', 'A quiet moment every morning'], ['fun', 'Plaisir', 'Prévoir une sortie rien que pour moi', 'Fun', 'Plan one outing just for me'],
];
export const COULEURS: [string, string, string][] = [['c', 'Blush', '#E98FA6'], ['t', 'Avoine', '#DCB79A'], ['m', 'Pêche', '#F3A47C'], ['j', 'Beurre', '#ECCB69'], ['v', 'Sauge', '#94C199'], ['o', 'Brume', '#96ABEA']];
export const teinte = (c: string) => COULEURS.find((x) => x[0] === c)?.[2] ?? COULEURS[0][2];

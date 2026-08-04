export interface CulinaryDishEntry {
  nomKeywords: string[];
  nom: {
    fr: string;
    ar: string;
    en: string;
  };
  description: {
    fr: string;
    ar: string;
    en: string;
  };
  allergenes: string[];
  tags: string[];
}

export const CULINARY_DATASET: CulinaryDishEntry[] = [
  // ─── Fast-Food, Shawarma & Paratha ──────────────────────────────────────────
  {
    nomKeywords: ['shawarma', 'شاورما', 'shawarma normal', 'turkey shawarma'],
    nom: { fr: 'Shawarma Traditionnel', ar: 'شاورما دجاج أصيلة', en: 'Traditional Shawarma' },
    description: {
      fr: 'Émincé de viande mariné aux épices orientales, grillé à la broche verticale et servi en sandwich ou sur assiette avec crème d’ail et condiments.',
      ar: 'شرائح دجاج متبلة بالطريقة الشرقية، مشوية على السيخ وتقدم في خبز طري مع صلصة الثوم والمخللات.',
      en: 'Thinly sliced marinated meat roasted on a vertical spit, served in warm bread with garlic sauce and pickles.',
    },
    allergenes: ['Gluten', 'Graines de sésame'],
    tags: ['Plat Chaud', 'Halal', 'Fait Maison'],
  },
  {
    nomKeywords: ['falafel', 'فلافل', 'falafel sandwich', 'falafel plate'],
    nom: { fr: 'Falafels Croustillants', ar: 'فلافل ذهبية مقرمشة', en: 'Crispy Falafel' },
    description: {
      fr: 'Boulettes dorées de pois chiches et fèves pilées aux herbes fraîches, dorées à l’huile et accompagnées de sauce tahina.',
      ar: 'أقراص الفلافل المقرمشة المحضرة من الحمص والأعشاب الطازجة تقدم مع صلصة الطحينة.',
      en: 'Golden crispy chickpea patties spiced with fresh herbs, served with creamy tahini sauce.',
    },
    allergenes: ['Graines de sésame'],
    tags: ['Végétarien', 'Plat Chaud', 'Halal', 'Fait Maison'],
  },
  {
    nomKeywords: ['paratha', 'باراتا', 'zinger paratha', 'falafel paratha', 'mathafi paratha'],
    nom: { fr: 'Sandwich Paratha Feuilleté', ar: 'ساندويش باراتا هندي مقرمش', en: 'Flaky Paratha Sandwich' },
    description: {
      fr: 'Pain plat indien feuilleté et doré au beurre, garni au choix (poulet zinger, falafel ou œuf) avec sauce épicée et légumes croquants.',
      ar: 'خبز باراتا محمر ومقرمش محشو بالدجاج المقرمش أو الفلافل مع الصلصة الحارة.',
      en: 'Layered flaky Indian flatbread stuffed with crispy chicken, falafel, or egg and spicy dressing.',
    },
    allergenes: ['Gluten', 'Lait', 'Œufs'],
    tags: ['Plat Chaud', 'Halal'],
  },

  // ─── Tapas & Entrées Gastronomiques ─────────────────────────────────────────
  {
    nomKeywords: ['crevettes pil pil', 'pil pil'],
    nom: { fr: 'Crevettes Pil Pil à l’Ail & Piment', ar: 'روبيان بيل بيل بالثوم والفلفل', en: 'Garlic & Chili Pil Pil Prawns' },
    description: {
      fr: 'Crevettes sauvages sautées dans une huile d’olive bouillonnante à l’ail écrasé, piment d’Espelette et persil plat.',
      ar: 'روبيان طازج مطهو في زيت الزيتون الحار مع الثوم المهروس والفلفل الحار.',
      en: 'Sizzling wild prawns cooked in bubbling olive oil with crushed garlic, chili pepper, and parsley.',
    },
    allergenes: ['Crustacés'],
    tags: ['Fruits de Mer', 'Plat Chaud', 'Chef Special'],
  },
  {
    nomKeywords: ['guacamole', 'guacamole nachos'],
    nom: { fr: 'Guacamole Maison & Chips Nachos', ar: 'غواكامولي طازج مع رقائق الناشوز', en: 'Fresh Guacamole & Nachos' },
    description: {
      fr: 'Avocats Hass écrasés au mortier avec jus de citron vert, coriandre fraîche, oignons rouges et galettes de nachos croustillantes.',
      ar: 'أفوكادو مهروس مع عصير الليمون والكزبرة والبصل يقدم مع رقائق المقرمشة.',
      en: 'Hand-mashed Hass avocados with lime juice, fresh cilantro, diced red onions, and crispy tortilla chips.',
    },
    allergenes: [],
    tags: ['Végétalien', 'Végétarien', 'Fait Maison', 'Plat Froid'],
  },
  {
    nomKeywords: ['burrata', 'buratta crémeuse', 'burrata cremeuse'],
    nom: { fr: 'Burrata Crémeuse & Tomates Rôties', ar: 'جبن البوراتا الإيطالية مع الطماطم', en: 'Creamy Burrata & Roasted Tomatoes' },
    description: {
      fr: 'Burrata italienne au cœur stracciatella fondant, servie sur lit de tomates confites, pesto de basilic et pignons torréfiés.',
      ar: 'جبن البوراتا الغني بالكريمة يقدم مع طماطم مكرملة وزيت الزيتون والريحان.',
      en: 'Creamy Italian burrata cheese served over confit tomatoes, basil pesto, and toasted pine nuts.',
    },
    allergenes: ['Lait', 'Fruits à coque'],
    tags: ['Végétarien', 'Plat Froid', 'Chef Special'],
  },
  {
    nomKeywords: ['carpaccio', 'carpaccio de thon', 'carpaccio de boeuf'],
    nom: { fr: 'Carpaccio Fines Tranches', ar: 'كارباتشيو رفيع متبل', en: 'Thinly Sliced Carpaccio' },
    description: {
      fr: 'Tranches extra-fines assaisonnées d’huile d’olive vierge, jus de citron, copeaux de parmesan AOP et câpres sauvages.',
      ar: 'شرائح رفيعة متبلة بزيت الزيتون والليمون وجبن البارميزان.',
      en: 'Paper-thin slices drizzled with virgin olive oil, lemon juice, parmesan shavings, and capers.',
    },
    allergenes: ['Lait', 'Poissons'],
    tags: ['Plat Froid', 'Chef Special'],
  },

  // ─── Viandes & Maturation ───────────────────────────────────────────────────
  {
    nomKeywords: ['souris d’agneau', 'souris d agneau', 'souris agneau'],
    nom: { fr: 'Souris d’Agneau Confite au Romarin', ar: 'موزة لحم الضأن المطهوة عسلاً', en: 'Braised Lamb Shank with Rosemary' },
    description: {
      fr: 'Souris d’agneau confite 7 heures au four avec ail en chemise, jus réduit au thym sauvage et légumes de saison.',
      ar: 'موزة ضأن مطهوة على نار هادئة لمدة ٧ ساعات مع الثوم والأعشاب العطرية.',
      en: 'Slow-braised lamb shank cooked for 7 hours until meltingly tender in rich rosemary reduction.',
    },
    allergenes: [],
    tags: ['Viande', 'Plat Chaud', 'Halal', 'Chef Special'],
  },
  {
    nomKeywords: ['cote de boeuf', 'côte de bœuf', 'viande maturee', 'viandes maturées'],
    nom: { fr: 'Côte de Bœuf Maturée à la Grille', ar: 'ضلع بقر معتق مشوي', en: 'Aged Grilled Rib Steak' },
    description: {
      fr: 'Pièce d’exception maturée sur os, saisie au feu de bois pour développer des arômes intenses et un jus savoureux.',
      ar: 'قطعة لحم بقر معتقة ممتازة مشوية على الفحم لتمنح نكهة غنية استثنائية.',
      en: 'Dry-aged bone-in beef rib steak seared over wood fire for intense flavor and succulence.',
    },
    allergenes: [],
    tags: ['Viande', 'Plat Chaud', 'Chef Special'],
  },

  // ─── Poissons & Pâtes ───────────────────────────────────────────────────────
  {
    nomKeywords: ['sole meuniere', 'sole meunière', 'sole grenobloise'],
    nom: { fr: 'Sole Meunière à la Grenobloise', ar: 'سمك صول مونيير', en: 'Sole Meunière Grenobloise' },
    description: {
      fr: 'Filet de sole fraîche doré au beurre noisette, relevé de câpres croquantes, jus de citron pressé et croutons croustillants.',
      ar: 'شريحة سمك صول طازج مطهوة بالزبذة، مع الكبر، عصير الليمون وقطع الخبز المحمص.',
      en: 'Fresh sole fillet pan-seared in brown butter, garnished with capers, lemon juice, and croutons.',
    },
    allergenes: ['Poissons', 'Lait', 'Gluten'],
    tags: ['Fruits de Mer', 'Chef Special', 'Plat Chaud'],
  },
  {
    nomKeywords: ['linguine gambas', 'paccheri', 'gnocchi'],
    nom: { fr: 'Linguine aux Gambas & Bisque', ar: 'معكرونة لينغويني بالربيان', en: 'King Prawn Linguine' },
    description: {
      fr: 'Pâtes fraîches al dente enrobées d’une réduction de bisque de homard, gambas poêlées, ail doux et basilic.',
      ar: 'معكرونة طازجة مطهوة مع صلصة المأكولات البحرية الغنية وقطع الربيان الكبير.',
      en: 'Fresh al dente pasta tossed in rich lobster bisque reduction with pan-seared king prawns.',
    },
    allergenes: ['Gluten', 'Crustacés', 'Lait'],
    tags: ['Fruits de Mer', 'Plat Chaud', 'Chef Special'],
  },

  // ─── Café & Petit Déjeuner ──────────────────────────────────────────────────
  {
    nomKeywords: ['avocado toast', 'avocado on sourdough'],
    nom: { fr: 'Avocado Toast au Pain au Levain', ar: 'توست الأفوكادو على خبز التخمير', en: 'Sourdough Avocado Toast' },
    description: {
      fr: 'Tranche de pain au levain grillée surmontée d’avocat écrasé au citron, piment doux, graines de sésame et huile d’olive.',
      ar: 'خبز التخمير المحمص يعلوه أفوكادو مهروس بالليمون ورقائق الفلفل والسمسم.',
      en: 'Toasted sourdough bread topped with crushed seasoned avocado, chili flakes, and extra virgin olive oil.',
    },
    allergenes: ['Gluten', 'Graines de sésame'],
    tags: ['Végétarien', 'Fait Maison', 'Plat Froid'],
  },
  {
    nomKeywords: ['americano', 'espresso', 'cappuccino', 'latte', 'cold brew'],
    nom: { fr: 'Café Spécialité Artisanal', ar: 'قهوة مختصة رفيعة', en: 'Specialty Coffee' },
    description: {
      fr: 'Café torréfié artisanalement à partir de grains pure origine Arabica, infusé à chaud ou à froid.',
      ar: 'قهوة مختصة مستخرجة من أوراق أرابيكا المحمصة بعناية.',
      en: 'Specialty coffee brewed from single-origin roasted Arabica beans, served hot or iced.',
    },
    allergenes: ['Lait'],
    tags: ['Plat Chaud', 'Plat Froid'],
  },

  // ─── Salades & Entrées ─────────────────────────────────────────────────────
  {
    nomKeywords: ['salade cesar', 'salade césar', 'caesar salad'],
    nom: { fr: 'Salade César', ar: 'سلطة قيصر', en: 'Caesar Salad' },
    description: {
      fr: 'Mélange croquant de romaine, filets de poulet grillé, copeaux de parmesan, croutons dorés et sa célèbre sauce césar crémeuse.',
      ar: 'مزيج مقرمش من خس الرومان، شرائح الدجاج المشوي، جبن البارميزان، قطع الخبز المحمص مع صلصة قيصر الكلاسيكية.',
      en: 'Crispy romaine lettuce, grilled chicken strips, shaved parmesan, golden croutons, and rich creamy caesar dressing.',
    },
    allergenes: ['Gluten', 'Lait', 'Œufs'],
    tags: ['Fait Maison', 'Plat Froid'],
  },
  {
    nomKeywords: ['salade grecque', 'greek salad'],
    nom: { fr: 'Salade Grecque', ar: 'سلطة يونانية', en: 'Greek Salad' },
    description: {
      fr: 'Concombres croquants, tomates gorgées de soleil, feta AOP, olives noires de Kalamata et oignons rouges assaisonnés à l’huile d’olive extra vierge.',
      ar: 'خيار مقرمش، طماطم طازجة، جبن الفيتا، زيتون كالاماتا أسود وبصل أحمر متبل بزيت الزيتون البكر الممتاز.',
      en: 'Crisp cucumbers, vine tomatoes, authentic feta cheese, Kalamata olives, and red onions dressed in extra virgin olive oil.',
    },
    allergenes: ['Lait'],
    tags: ['Végétarien', 'Plat Froid', 'Fait Maison'],
  },
  {
    nomKeywords: ['harira', 'soupe harira'],
    nom: { fr: 'Soupe Harira Traditionnelle', ar: 'حريرة مغربية تقليدية', en: 'Traditional Harira Soup' },
    description: {
      fr: 'Soupe marocaine riche et parfumée aux tomates, pois chiches, lentilles, viande tendue et herbes fraîches relevées d’épices orientales.',
      ar: 'شوربة مغربية غنية بالمعكرونة والحمص والعدس وقطع اللحم مع الأعشاب الطازجة والتوابل الأصيلة.',
      en: 'Rich and aromatic Moroccan soup made with tomatoes, chickpeas, lentils, tender meat, and fresh herbs.',
    },
    allergenes: ['Gluten', 'Céleri'],
    tags: ['Plat Chaud', 'Halal', 'Fait Maison'],
  },
  {
    nomKeywords: ['pastilla', 'bastilla'],
    nom: { fr: 'Pastilla au Poulet & Amandes', ar: 'بسطيلة بالدجاج واللوز', en: 'Chicken & Almond Pastilla' },
    description: {
      fr: 'Feuilleté croustillant garni d’un effiloché de poulet aux épices douces et d’une farce croquante aux amandes torréfiées dorées au sucre et à la cannelle.',
      ar: 'ورقة بسطيلة مقرمشة محشوة بالدجاج المتبل مع اللوز المحمص المعطر بالقرفة والسكر.',
      en: 'Crispy flaky pastry filled with spiced tender chicken and sweet toasted almonds flavored with cinnamon.',
    },
    allergenes: ['Gluten', 'Fruits à coque', 'Œufs'],
    tags: ['Chef Special', 'Plat Chaud', 'Halal'],
  },
  {
    nomKeywords: ['tajine de poulet', 'tajine poulet', 'chicken tajine'],
    nom: { fr: 'Tajine de Poulet aux Citrons Confits & Olives', ar: 'طاجين الدجاج بالليمون المخلل والزيتون', en: 'Chicken Tagine with Preserved Lemons & Olives' },
    description: {
      fr: 'Cuisse de poulet fermier mijotée à étouffée dans un dôme en terre cuite, agrémentée de citrons confits, d’olives rouges et de safran pur.',
      ar: 'فخذ دجاج بلدي مطهو على نار هادئة في طاجين فخاري مع الليمون المخلل والزيتون الأحمر والشعيرات الزعفران.',
      en: 'Slow-cooked farm chicken in a traditional clay pot with preserved lemons, red olives, and saffron sauce.',
    },
    allergenes: [],
    tags: ['Plat Chaud', 'Halal', 'Fait Maison', 'Chef Special'],
  },
  {
    nomKeywords: ['tajine d’agneau', 'tajine agneau', 'lamb tagine'],
    nom: { fr: 'Tajine d’Agneau aux Pruneaux & Amandes', ar: 'طاجين اللحم بالبرقوق واللوز', en: 'Lamb Tagine with Prunes & Almonds' },
    description: {
      fr: 'Morceaux d’agneau fondants caramélisés aux pruneaux moelleux, sésame grillé et amandes croquantes au miel et cannelle.',
      ar: 'قطع لحم ضأن طرية مكرملة بالبرقوق المجفف، الزنجلان المحمص واللوز المقرمش برائحة القرفة والعسل.',
      en: 'Tender lamb caramelized with sweet prunes, toasted sesame seeds, and crunchy honey-glazed almonds.',
    },
    allergenes: ['Fruits à coque', 'Graines de sésame'],
    tags: ['Plat Chaud', 'Halal', 'Viande', 'Chef Special'],
  },
  {
    nomKeywords: ['couscous', 'couscous royal'],
    nom: { fr: 'Couscous Royal aux Sept Légumes', ar: 'كسكس ملكي بالسبع خضار', en: 'Royal Seven-Vegetable Couscous' },
    description: {
      fr: 'Semoule fine cuite à la vapeur servie avec un assortiment de légumes du jardin, viandes tendres (agneau, poulet, merguez) et bouillon parfumé.',
      ar: 'سميد ناعم مطهو بالبخار يقدم مع خضار الموسم المحضرة في مرق معطر مع قطع اللحم والدجاج والمرقاز.',
      en: 'Fluffy steamed semolina grain served with garden vegetables, tender meats, and rich aromatic broth.',
    },
    allergenes: ['Gluten'],
    tags: ['Plat Chaud', 'Halal', 'Fait Maison'],
  },
  {
    nomKeywords: ['pizza margherita', 'margherita'],
    nom: { fr: 'Pizza Margherita Authentique', ar: 'بيتزا مارغريتا إيطالية', en: 'Authentic Margherita Pizza' },
    description: {
      fr: 'Pâte artisanale levée 48h, sauce tomate San Marzano, mozzarella fior di latte fondante et feuilles de basilic frais.',
      ar: 'عجينة مخمرة بعناية، صلصة طماطم سان مارزانو، جبن الموزاريلا المذاب وأوراق الريحان الطازجة.',
      en: 'Artisanal dough, San Marzano tomato sauce, melted fior di latte mozzarella, and fresh basil leaves.',
    },
    allergenes: ['Gluten', 'Lait'],
    tags: ['Végétarien', 'Plat Chaud', 'Fait Maison'],
  },
  {
    nomKeywords: ['burger', 'burger gourmet', 'cheeseburger'],
    nom: { fr: 'Burger Gourmet au Bœuf', ar: 'برغر غورميه باللحم', en: 'Gourmet Beef Burger' },
    description: {
      fr: 'Steak haché de bœuf pur jus grillé, cheddar affiné fondant, oignons caramélisés, cornichons et sauce maison dans un bun brioché.',
      ar: 'شريحة لحم بقر مشوية، جبن الشيدر الذائب، بصل مكرمل وشريحة طماطم في خبز بريوش طري.',
      en: 'Juicy grilled beef patty, melted aged cheddar, caramelized onions, pickles, and signature sauce in a toasted brioche bun.',
    },
    allergenes: ['Gluten', 'Lait', 'Œufs', 'Graines de sésame'],
    tags: ['Plat Chaud', 'Viande'],
  },
  {
    nomKeywords: ['tiramisu'],
    nom: { fr: 'Tiramisu Italien Traditionnel', ar: 'تيراميسو إيطالي كلاسيكي', en: 'Traditional Italian Tiramisu' },
    description: {
      fr: 'Biscuits cuillères imbibés d’espresso intense, crème onctueuse au mascarpone et saupoudrage généreux de cacao amer.',
      ar: 'بسكويت المطبخ المنقوع في قهوة إسبريسو مع طبقات كريمة الماسكاربونية والغبار الكاكاو.',
      en: 'Savoiardi ladyfingers soaked in espresso, layered with light mascarpone cream and dusted with dark cocoa.',
    },
    allergenes: ['Gluten', 'Lait', 'Œufs'],
    tags: ['Fait Maison', 'Plat Froid'],
  },
  {
    nomKeywords: ['jus d’orange', 'jus orange', 'orange juice'],
    nom: { fr: 'Jus d’Orange Fraîchement Pressé', ar: 'عصير برتقال طازج', en: 'Freshly Squeezed Orange Juice' },
    description: {
      fr: '100% oranges de saison pressées minute, gorgé de vitamine C naturelle sans aucun sucre ajouté.',
      ar: 'عصير برتقال طبيعي ١٠٠٪ معصور عند الطلب بدون إضافة سكر.',
      en: '100% pure seasonal oranges squeezed to order, rich in natural vitamin C with no added sugar.',
    },
    allergenes: [],
    tags: ['Plat Froid', 'Fait Maison'],
  },
];

/**
 * Trouve une entrée du dataset correspondant au nom d'un plat.
 */
export function findCulinaryMatch(platNom: string): CulinaryDishEntry | null {
  const lower = platNom.toLowerCase().trim();
  for (const entry of CULINARY_DATASET) {
    if (entry.nomKeywords.some((kw) => lower.includes(kw))) {
      return entry;
    }
  }
  return null;
}

/**
 * Génère une description spécifique et pertinente pour tout plat non répertorié.
 */
export function generateSpecificDescription(platNom: string, catNom?: string): { fr: string; ar: string; en: string } {
  const cleanNom = platNom.trim();
  const lowerNom = cleanNom.toLowerCase();
  const categoryStr = (catNom || '').toUpperCase();

  // Si le nom contient une liste d'ingrédients séparés par des virgules (ex: "Pomme de terre grenaille, capres, citron, persil, croutos")
  if (cleanNom.includes(',')) {
    const ingredients = cleanNom.split(',').map((s) => s.trim()).filter(Boolean);
    const mainItem = ingredients[0];
    const rest = ingredients.slice(1).join(', ');
    return {
      fr: `Accompagnement savoureux de ${mainItem.toLowerCase()}, sublimé par des ${rest}.`,
      ar: `${mainItem} ممتازة متبلة بـ ${rest}.`,
      en: `Delicious ${mainItem} seasoned with ${rest}.`,
    };
  }

  if (lowerNom.includes('sole') || lowerNom.includes('poisson') || lowerNom.includes('dorade') || lowerNom.includes('merlan')) {
    return {
      fr: `Filet de poisson frais cuisiné minute avec des aromates de saison pour une chair tendre et savoureuse.`,
      ar: `سمك طازج مطهو عند الطلب مع أعشاب عطرية لقوام طري ونكهة ممتازة.`,
      en: `Fresh fish fillet delicately prepared with seasonal herbs for a tender, flavorful bite.`,
    };
  }

  if (lowerNom.includes('pomme') || lowerNom.includes('frite') || lowerNom.includes('purée') || lowerNom.includes('riz')) {
    return {
      fr: `Accompagnement préparé maison pour sublimer vos plats.`,
      ar: `طبق جانبي منزلي محضر بعناية ليعزز وجبتك.`,
      en: `Homemade side dish freshly prepared to accompany your meal.`,
    };
  }

  if (categoryStr.includes('BOISSON') || categoryStr.includes('DRINK') || categoryStr.includes('COFFEE')) {
    return {
      fr: `Boisson rafraîchissante ou boisson chaude servie avec soin pour accompagner idéalement votre repas.`,
      ar: `مشروب منعش يقدم بارداً أو ساطخاً ليكون الخيار المثالي مع وجبتك.`,
      en: `Refreshing beverage served chilled or warm to complement your meal.`,
    };
  }

  if (categoryStr.includes('DESSERT') || categoryStr.includes('SWEET') || categoryStr.includes('BITE')) {
    return {
      fr: `Création sucrée mariant saveurs gourmandes et textures délicates.`,
      ar: `حلوى غنية تجمع بين النكهات الرفيعة والقوام الناعم.`,
      en: `Sweet creation blending indulgent flavors and delicate textures.`,
    };
  }

  if (categoryStr.includes('ENTRÉ') || categoryStr.includes('STARTER') || categoryStr.includes('TAPAS')) {
    return {
      fr: `Entrée ou assortiment gourmand élaboré avec des ingrédients frais de saison.`,
      ar: `مقبلات شهية مجهزة بمكونات طازجة لفتح الشهية.`,
      en: `Appetizing starter or tapas crafted with fresh seasonal ingredients.`,
    };
  }

  return {
    fr: `Recette savoureuse préparée avec soin à partir d'ingrédients frais de qualité.`,
    ar: `وصفة شهية محضرة بعناية من مكونات طازجة عالية الجودة.`,
    en: `Savory recipe carefully prepared using quality fresh ingredients.`,
  };
}

/**
 * Détecte les allergènes probables pour tout plat en analysant ses ingrédients supposés.
 */
export function detectProbableAllergens(platNom: string, catNom?: string): string[] {
  const match = findCulinaryMatch(platNom);
  if (match) return match.allergenes;

  const allergens: string[] = [];
  const lower = platNom.toLowerCase();
  const catLower = (catNom || '').toLowerCase();

  // Gluten
  if (
    lower.includes('pain') || lower.includes('pâte') || lower.includes('pizza') ||
    lower.includes('burger') || lower.includes('pasta') || lower.includes('spaghetti') ||
    lower.includes('couscous') || lower.includes('tarte') || lower.includes('biscuit') ||
    lower.includes('pastilla') || lower.includes('brioche') || lower.includes('crouton') ||
    lower.includes('nugget') || lower.includes('lasagne') || lower.includes('paratha') ||
    lower.includes('toast') || lower.includes('croissant') || lower.includes('scone') ||
    catLower.includes('pizza') || catLower.includes('pâte')
  ) {
    allergens.push('Gluten');
  }

  // Lait / Produits laitiers
  if (
    lower.includes('fromage') || lower.includes('parmesan') || lower.includes('cheddar') ||
    lower.includes('mozzarella') || lower.includes('crème') || lower.includes('lait') ||
    lower.includes('beurre') || lower.includes('tiramisu') || lower.includes('cheesecake') ||
    lower.includes('gratine') || lower.includes('gratiné') || lower.includes('burrata') ||
    lower.includes('stracciatella') || lower.includes('feta') || lower.includes('yogurt')
  ) {
    allergens.push('Lait');
  }

  // Crustacés
  if (
    lower.includes('crevette') || lower.includes('gambas') || lower.includes('homard') ||
    lower.includes('langouste') || lower.includes('fruit de mer') || lower.includes('prawn')
  ) {
    allergens.push('Crustacés');
  }

  // Poissons
  if (
    lower.includes('poisson') || lower.includes('saumon') || lower.includes('thon') ||
    lower.includes('dorade') || lower.includes('sushi') || lower.includes('sashimi') ||
    lower.includes('merlan') || lower.includes('sole') || lower.includes('daurade') ||
    lower.includes('bar') || lower.includes('fish')
  ) {
    allergens.push('Poissons');
  }

  // Œufs
  if (
    lower.includes('oeuf') || lower.includes('œuf') || lower.includes('mayonnaise') ||
    lower.includes('mayo') || lower.includes('tiramisu') || lower.includes('omelette') ||
    lower.includes('egg')
  ) {
    allergens.push('Œufs');
  }

  // Fruits à coque
  if (
    lower.includes('amande') || lower.includes('noix') || lower.includes('pistache') ||
    lower.includes('pignon') || lower.includes('noisette') || lower.includes('nut')
  ) {
    allergens.push('Fruits à coque');
  }

  // Graines de sésame
  if (lower.includes('sésame') || lower.includes('sesame') || lower.includes('zenglan')) {
    allergens.push('Graines de sésame');
  }

  // Soja
  if (lower.includes('soja') || lower.includes('soy') || lower.includes('tofu')) {
    allergens.push('Soja');
  }

  return allergens;
}

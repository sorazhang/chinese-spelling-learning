// daily-content.js — content for the Daily Mission (每日任务) feature.
// Pure data + pure generators, no DOM, no Firebase. js/daily.js decides
// which of these to show on a given day.
//
// Aligned to the Singapore MOE Primary 3 syllabuses:
//  - Science (taught in English): Diversity of living & non-living things,
//    plants, animals, fungi & bacteria, materials, magnets, life cycles,
//    the digestive system.
//  - Mathematics (taught in English): whole numbers to 10 000, + − × ÷,
//    times tables 6–9, money, length/mass/volume, time, fractions,
//    area & perimeter, number patterns, simple word problems.
//  - 华语 (欢乐伙伴 P3 level): 量词、反义词、近义词、偏旁、选词填空、
//    标点、多音字、常用词语 — plus one question a day drawn from this
//    week's 听写 vocab set (S.vocabSets.c4), so it ties to school homework.
//
// Bank question shape: { id, t (topic), q, o: [4 options], a (index of the
// correct option in o), why (short "did you know" explanation) }.
// Ids are stable and Firebase-key-safe — js/daily.js stores them in the
// spaced-repetition review queue, so NEVER renumber or reuse an id; append
// new questions with new ids instead.

// ── SCIENCE ─────────────────────────────────────────────────────────────────
export var SCIENCE = [
  // Living & non-living things
  { id: 's01', t: 'Living things', q: 'Which of these is a LIVING thing?', o: ['A mushroom', 'A rock', 'A cloud', 'A plastic toy'], a: 0, why: 'A mushroom is a fungus. It grows, needs food and water, and reproduces (makes spores), so it is living!' },
  { id: 's02', t: 'Living things', q: 'Which is NOT something ALL living things do?', o: ['Move from place to place', 'Grow', 'Need water', 'Reproduce'], a: 0, why: 'Plants are living but cannot walk from place to place. All living things grow, need air, food & water, respond and reproduce.' },
  { id: 's03', t: 'Living things', q: 'A sunflower turns to face the Sun. This shows that living things can…', o: ['respond to changes', 'reproduce', 'breathe', 'move from place to place'], a: 0, why: 'Living things respond to changes around them, such as light, touch and temperature.' },
  { id: 's04', t: 'Living things', q: 'A car moves and needs fuel. Why is it still NON-living?', o: ['It cannot grow or reproduce', 'It is made of metal', 'It is too big', 'It has wheels'], a: 0, why: 'Moving and using energy are not enough. A car never grows bigger by itself or makes baby cars!' },
  { id: 's05', t: 'Living things', q: 'A seed in a packet is…', o: ['living, but resting', 'non-living', 'dead', 'a kind of rock'], a: 0, why: 'A seed is alive but "sleeping". Give it water, air and warmth and it will germinate (start to grow).' },

  // Plants
  { id: 's06', t: 'Plants', q: 'Which part of a plant takes in water from the soil?', o: ['Roots', 'Leaves', 'Flowers', 'Fruits'], a: 0, why: 'Roots take in water and mineral salts, and also hold the plant firmly in the ground.' },
  { id: 's07', t: 'Plants', q: 'Where does a plant make most of its food?', o: ['In the leaves', 'In the roots', 'In the flowers', 'In the soil'], a: 0, why: 'Leaves use sunlight, air and water to make food. This is called photosynthesis.' },
  { id: 's08', t: 'Plants', q: 'What does the stem of a plant do?', o: ['Holds the plant up and carries water', 'Makes seeds', 'Takes in sunlight only', 'Attracts bees'], a: 0, why: 'The stem is like a pipe and a pillar: it supports the plant and carries water and food around it.' },
  { id: 's09', t: 'Plants', q: 'Which of these plants does NOT make flowers?', o: ['Fern', 'Hibiscus', 'Rose', 'Sunflower'], a: 0, why: 'Ferns are non-flowering plants. They reproduce using spores, found on the underside of their leaves.' },
  { id: 's10', t: 'Plants', q: 'Mosses and ferns reproduce by…', o: ['spores', 'seeds', 'eggs', 'flowers'], a: 0, why: 'Spores are tiny, dust-like and carried by wind. Flowering plants make seeds instead.' },
  { id: 's11', t: 'Plants', q: 'Why are many flowers brightly coloured and sweet-smelling?', o: ['To attract insects and birds', 'To scare animals away', 'To keep warm', 'To store water'], a: 0, why: 'Bees and butterflies visit flowers for nectar and carry pollen from flower to flower — this helps seeds form.' },
  { id: 's12', t: 'Plants', q: 'A plant kept in a dark cupboard for a week will most likely…', o: ['turn yellow and weak', 'grow faster', 'turn blue', 'grow more flowers'], a: 0, why: 'Without light, a plant cannot make food. Its leaves lose their green colour and it becomes weak.' },
  { id: 's13', t: 'Plants', q: 'Which plant has a stem that is weak and climbs on other things?', o: ['Money plant', 'Rain tree', 'Coconut tree', 'Cactus'], a: 0, why: 'Climbers like the money plant have weak stems, so they cling to other things to reach the sunlight.' },

  // Animals
  { id: 's14', t: 'Animals', q: 'Which animal is a MAMMAL?', o: ['Whale', 'Shark', 'Penguin', 'Crocodile'], a: 0, why: 'Whales live in the sea but breathe air with lungs, have some hair, and feed milk to their young — they are mammals!' },
  { id: 's15', t: 'Animals', q: 'All birds have…', o: ['feathers and a beak', 'the ability to fly', 'teeth', 'four legs'], a: 0, why: 'Feathers and beaks are what make a bird a bird. Penguins and ostriches cannot fly, but they are still birds.' },
  { id: 's16', t: 'Animals', q: 'An insect has how many legs?', o: ['6', '8', '4', '10'], a: 0, why: 'Insects have 6 legs and 3 body parts (head, thorax, abdomen). Spiders have 8 legs — they are NOT insects!' },
  { id: 's17', t: 'Animals', q: 'Which of these is NOT an insect?', o: ['Spider', 'Ant', 'Butterfly', 'Grasshopper'], a: 0, why: 'A spider has 8 legs and only 2 body parts. It belongs to a group called arachnids.' },
  { id: 's18', t: 'Animals', q: 'How do fish breathe in water?', o: ['With gills', 'With lungs', 'Through their tail', 'Through their skin only'], a: 0, why: 'Gills take in oxygen that is dissolved in the water. That is why fish die when they are out of water too long.' },
  { id: 's19', t: 'Animals', q: 'A frog is an amphibian. What does that mean?', o: ['It can live both in water and on land', 'It has feathers', 'It feeds milk to its young', 'It has scales and lays eggs on land'], a: 0, why: '"Amphibian" means "double life". Tadpoles live in water; adult frogs can live on land too.' },
  { id: 's20', t: 'Animals', q: 'Which animal is a REPTILE?', o: ['Lizard', 'Frog', 'Bat', 'Dolphin'], a: 0, why: 'Reptiles have dry, scaly skin and most lay eggs with tough shells. Lizards, snakes, turtles and crocodiles are reptiles.' },
  { id: 's21', t: 'Animals', q: 'A bat can fly. Which group does it belong to?', o: ['Mammals', 'Birds', 'Insects', 'Reptiles'], a: 0, why: 'Bats have fur, give birth to live young and feed them milk. They are the only mammals that can truly fly!' },
  { id: 's22', t: 'Animals', q: 'Which body covering do MAMMALS have?', o: ['Hair or fur', 'Feathers', 'Dry scales', 'Moist, slimy skin'], a: 0, why: 'Even whales and elephants have a little hair. Hair or fur is a key feature of mammals.' },

  // Fungi & bacteria
  { id: 's23', t: 'Fungi & bacteria', q: 'How do fungi get their food?', o: ['From dead or decaying things', 'By making it in their leaves', 'From sunlight only', 'They do not need food'], a: 0, why: 'Fungi cannot make their own food. They break down dead plants, animals and food — that is why mould grows on old bread.' },
  { id: 's24', t: 'Fungi & bacteria', q: 'Bread left in a warm, damp place grows green fuzz. What is it?', o: ['Mould (a fungus)', 'A plant', 'Dust', 'Sugar'], a: 0, why: 'Mould is a fungus. It grows best in warm, damp, dark places — so keep bread dry!' },
  { id: 's25', t: 'Fungi & bacteria', q: 'Which statement about bacteria is TRUE?', o: ['Some are useful, some cause disease', 'All bacteria are harmful', 'You can see them easily with your eyes', 'They are a kind of plant'], a: 0, why: 'Bacteria are too tiny to see without a microscope. Some help make yoghurt; some make us sick — so wash your hands!' },
  { id: 's26', t: 'Fungi & bacteria', q: 'Which food is made with the help of bacteria?', o: ['Yoghurt', 'Apple', 'Rice', 'Salt'], a: 0, why: 'Useful bacteria turn milk into yoghurt. Yeast (a fungus) helps bread rise.' },
  { id: 's27', t: 'Fungi & bacteria', q: 'Why do we keep food in the fridge?', o: ['Cold slows down the growth of bacteria and fungi', 'Cold kills all germs', 'It makes food heavier', 'It adds vitamins'], a: 0, why: 'Bacteria and fungi grow slowly in the cold, so food stays fresh longer. They are not all killed, though.' },

  // Materials
  { id: 's28', t: 'Materials', q: 'Which material is best for making a window?', o: ['Glass', 'Wood', 'Metal', 'Cloth'], a: 0, why: 'Glass is transparent — it lets light pass through, so we can see outside.' },
  { id: 's29', t: 'Materials', q: 'Raincoats are made of plastic because plastic is…', o: ['waterproof', 'strong as steel', 'transparent', 'magnetic'], a: 0, why: 'Waterproof materials do not let water pass through. Plastic and rubber are waterproof.' },
  { id: 's30', t: 'Materials', q: 'Which material is the most FLEXIBLE (bends easily without breaking)?', o: ['Rubber', 'Glass', 'Ceramic', 'Stone'], a: 0, why: 'Rubber can bend and stretch and then go back to its shape. Glass and ceramic break when bent.' },
  { id: 's31', t: 'Materials', q: 'Why are frying pans made of metal?', o: ['Metal lets heat pass through easily', 'Metal is light like paper', 'Metal is transparent', 'Metal absorbs water'], a: 0, why: 'Metals are good conductors of heat. But the handle is often plastic or wood so you do not burn your hand!' },
  { id: 's32', t: 'Materials', q: 'Which object will most likely FLOAT on water?', o: ['A wooden block', 'A steel spoon', 'A glass marble', 'A stone'], a: 0, why: 'Most wood floats on water. Small solid metal, glass and stone objects usually sink.' },
  { id: 's33', t: 'Materials', q: 'A paper towel soaks up spilled water because it is…', o: ['absorbent', 'waterproof', 'magnetic', 'transparent'], a: 0, why: 'Absorbent materials soak up water. Sponges, cloth and paper towels are absorbent.' },
  { id: 's34', t: 'Materials', q: 'Which material lets NO light pass through (opaque)?', o: ['Wood', 'Clear glass', 'Clear plastic film', 'Clean water'], a: 0, why: 'Opaque materials block light completely and make shadows. Wood, metal and cardboard are opaque.' },

  // Magnets
  { id: 's35', t: 'Magnets', q: 'Which object will a magnet attract?', o: ['An iron nail', 'A wooden pencil', 'A plastic ruler', 'A rubber band'], a: 0, why: 'Magnets attract magnetic materials: iron, steel, nickel and cobalt.' },
  { id: 's36', t: 'Magnets', q: 'What happens when you bring the N pole of one magnet near the N pole of another?', o: ['They push apart (repel)', 'They pull together (attract)', 'Nothing happens', 'They lose their magnetism'], a: 0, why: 'Like poles repel (N–N, S–S). Unlike poles attract (N–S).' },
  { id: 's37', t: 'Magnets', q: 'Is an aluminium drink can attracted to a magnet?', o: ['No, aluminium is not magnetic', 'Yes, all metals are magnetic', 'Only when it is empty', 'Only when it is cold'], a: 0, why: 'Not all metals are magnetic! Aluminium, copper, gold and silver are NOT attracted to magnets.' },
  { id: 's38', t: 'Magnets', q: 'Where is the magnetic force of a bar magnet STRONGEST?', o: ['At the two poles (ends)', 'In the middle', 'It is the same everywhere', 'Only on the N side'], a: 0, why: 'Try it: paper clips stick mostly at the two ends of a bar magnet, where the poles are.' },
  { id: 's39', t: 'Magnets', q: 'A freely hanging bar magnet will always point…', o: ['North–South', 'East–West', 'Up–Down', 'Anywhere'], a: 0, why: 'This is how a compass works! The Earth itself behaves like a giant magnet.' },

  // Life cycles
  { id: 's40', t: 'Life cycles', q: 'Which is the correct life cycle of a butterfly?', o: ['Egg → Larva → Pupa → Adult', 'Egg → Pupa → Larva → Adult', 'Larva → Egg → Adult → Pupa', 'Egg → Adult → Larva'], a: 0, why: 'This is a 4-stage life cycle. The larva (caterpillar) eats a lot; inside the pupa it changes into a butterfly.' },
  { id: 's41', t: 'Life cycles', q: 'A young cockroach (nymph) looks like…', o: ['a smaller adult without wings', 'a caterpillar', 'a worm', 'a tadpole'], a: 0, why: 'Cockroaches have a 3-stage life cycle: egg → nymph → adult. The nymph moults (sheds its skin) as it grows.' },
  { id: 's42', t: 'Life cycles', q: 'Which stage of the frog\'s life cycle lives only in water and breathes with gills?', o: ['Tadpole', 'Adult frog', 'Froglet on land', 'None'], a: 0, why: 'Tadpoles have tails and gills. As they grow, they get legs, lose the tail and develop lungs.' },
  { id: 's43', t: 'Life cycles', q: 'Which stage of a mosquito\'s life cycle lives in water?', o: ['Larva', 'Adult', 'None of them', 'Only the egg on land'], a: 0, why: 'Mosquito larvae ("wrigglers") live in stagnant water. That is why we should not leave water in flower pot plates — no breeding!' },
  { id: 's44', t: 'Life cycles', q: 'What does a seed need to germinate (start growing)?', o: ['Water, air and warmth', 'Only sunlight', 'Only soil', 'Fertiliser and darkness'], a: 0, why: 'Surprise: a seed does not need light or soil to germinate — try growing green beans on wet cotton wool!' },
  { id: 's45', t: 'Life cycles', q: 'The chicken\'s life cycle has how many stages?', o: ['3: egg → chick → adult', '4: egg → larva → pupa → adult', '2: egg → adult', '5 stages'], a: 0, why: 'A chick looks like a small version of its parents, so there is no larva or pupa stage.' },
  { id: 's46', t: 'Life cycles', q: 'Why does a caterpillar shed its skin many times?', o: ['Its skin cannot stretch as it grows', 'It is too hot', 'To change colour', 'To scare birds'], a: 0, why: 'The old skin gets too tight. Shedding skin is called moulting.' },

  // Digestive system
  { id: 's47', t: 'Digestive system', q: 'Where does digestion START?', o: ['In the mouth', 'In the stomach', 'In the large intestine', 'In the gullet'], a: 0, why: 'Teeth break food into small pieces, and saliva starts to digest it. That is why we should chew well!' },
  { id: 's48', t: 'Digestive system', q: 'In which organ is digested food absorbed into the blood?', o: ['Small intestine', 'Stomach', 'Mouth', 'Gullet'], a: 0, why: 'The small intestine is very long — about 6 metres in an adult — so it can absorb lots of digested food.' },
  { id: 's49', t: 'Digestive system', q: 'What is the correct order food travels in?', o: ['Mouth → gullet → stomach → small intestine → large intestine', 'Mouth → stomach → gullet → large intestine', 'Gullet → mouth → stomach', 'Mouth → large intestine → small intestine'], a: 0, why: 'The large intestine comes last: it takes water back from undigested food.' },
  { id: 's50', t: 'Digestive system', q: 'What is the main job of the large intestine?', o: ['To absorb water from undigested food', 'To chew food', 'To make saliva', 'To pump blood'], a: 0, why: 'Drinking enough water and eating fibre (vegetables, fruits) helps your large intestine work well.' },

  // A bit more variety
  { id: 's51', t: 'Animals', q: 'Which animal gives birth to live young?', o: ['Dog', 'Chicken', 'Turtle', 'Butterfly'], a: 0, why: 'Most mammals give birth to live young. Birds, most reptiles and insects lay eggs.' },
  { id: 's52', t: 'Plants', q: 'The fruit of a plant protects the…', o: ['seeds', 'roots', 'leaves', 'stem'], a: 0, why: 'A fruit grows from a flower and holds seeds inside. Tomatoes and cucumbers are fruits too!' },
  { id: 's53', t: 'Materials', q: 'Which property makes steel good for building bridges?', o: ['It is strong', 'It is transparent', 'It is absorbent', 'It is flexible like rubber'], a: 0, why: 'Strength means a material can carry heavy loads without breaking.' },
  { id: 's54', t: 'Living things', q: 'Which of these needs FOOD to stay alive?', o: ['A goldfish', 'A pebble', 'A toy robot', 'A pencil'], a: 0, why: 'All living things need food for energy. Plants make their own food; animals must eat.' },
  { id: 's55', t: 'Magnets', q: 'Which can a magnet attract through?', o: ['A sheet of paper', 'Nothing at all', 'Only air', 'Only glass'], a: 0, why: 'Magnetic force can pass through non-magnetic materials like paper, plastic, glass and even water.' },
  { id: 's56', t: 'Fungi & bacteria', q: 'Which of these is a fungus?', o: ['Yeast', 'Moss', 'Fern', 'Seaweed'], a: 0, why: 'Yeast is a tiny fungus used to make bread rise. Moss, ferns and seaweed make their own food like plants.' },
  { id: 's57', t: 'Life cycles', q: 'Which animal changes the MOST in appearance as it grows?', o: ['Butterfly', 'Dog', 'Chicken', 'Cockroach'], a: 0, why: 'A caterpillar looks nothing like a butterfly! This big change is called complete metamorphosis.' },
  { id: 's58', t: 'Animals', q: 'Which feature helps a fish move in water?', o: ['Fins and a tail', 'Feathers', 'Fur', 'Claws'], a: 0, why: 'Fish use their tail to push forward and their fins to steer and balance.' },
  { id: 's59', t: 'Digestive system', q: 'The stomach mixes food with…', o: ['digestive juices', 'air', 'blood', 'saliva only'], a: 0, why: 'The stomach churns food with digestive juices, turning it into a thick liquid.' },
  { id: 's60', t: 'Materials', q: 'Which material is best for a cup to hold hot soup safely?', o: ['Ceramic', 'Paper tissue', 'Cloth', 'Aluminium foil'], a: 0, why: 'Ceramic is waterproof and does not let heat pass through quickly, so your hands stay safe.' }
];

// ── 华语 ────────────────────────────────────────────────────────────────────
export var CHINESE = [
  // 量词
  { id: 'c01', t: '量词', q: '一（　）书', o: ['本', '张', '条', '只'], a: 0, why: '书、本子用「本」：一本书、一本故事书。' },
  { id: 'c02', t: '量词', q: '一（　）纸', o: ['张', '本', '把', '头'], a: 0, why: '薄薄平平的东西用「张」：一张纸、一张桌子、一张照片。' },
  { id: 'c03', t: '量词', q: '一（　）鱼', o: ['条', '只', '个', '匹'], a: 0, why: '长长的东西常用「条」：一条鱼、一条河、一条裤子。' },
  { id: 'c04', t: '量词', q: '一（　）雨伞', o: ['把', '条', '张', '本'], a: 0, why: '有把手的东西用「把」：一把伞、一把椅子、一把刀。' },
  { id: 'c05', t: '量词', q: '一（　）大象', o: ['头', '条', '张', '朵'], a: 0, why: '大象、牛、猪常用「头」：一头大象、一头牛。' },
  { id: 'c06', t: '量词', q: '一（　）花', o: ['朵', '颗', '头', '把'], a: 0, why: '花用「朵」：一朵花、一朵白云。' },
  { id: 'c07', t: '量词', q: '一（　）马', o: ['匹', '条', '头', '张'], a: 0, why: '马用「匹」：一匹马。' },
  { id: 'c08', t: '量词', q: '一（　）衣服', o: ['件', '条', '双', '本'], a: 0, why: '上衣用「件」：一件衣服；裤子用「条」；鞋子用「双」。' },
  { id: 'c09', t: '量词', q: '一（　）鞋子', o: ['双', '件', '张', '只'], a: 0, why: '成对的东西用「双」：一双鞋、一双筷子、一双手。' },
  { id: 'c10', t: '量词', q: '一（　）星星', o: ['颗', '朵', '条', '本'], a: 0, why: '小小圆圆的东西用「颗」：一颗星星、一颗糖、一颗牙齿。' },

  // 反义词
  { id: 'c11', t: '反义词', q: '「高兴」的反义词是？', o: ['难过', '快乐', '开心', '兴奋'], a: 0, why: '高兴 ↔ 难过。快乐、开心是「高兴」的近义词。' },
  { id: 'c12', t: '反义词', q: '「干净」的反义词是？', o: ['肮脏', '整齐', '漂亮', '清洁'], a: 0, why: '干净 ↔ 肮脏（āng zāng）。' },
  { id: 'c13', t: '反义词', q: '「勇敢」的反义词是？', o: ['胆小', '大胆', '聪明', '认真'], a: 0, why: '勇敢 ↔ 胆小。' },
  { id: 'c14', t: '反义词', q: '「热闹」的反义词是？', o: ['安静', '吵闹', '快乐', '拥挤'], a: 0, why: '热闹 ↔ 安静（冷清）。' },
  { id: 'c15', t: '反义词', q: '「仔细」的反义词是？', o: ['马虎', '认真', '小心', '细心'], a: 0, why: '仔细 ↔ 马虎（粗心）。做功课要仔细，不要马虎哦！' },
  { id: 'c16', t: '反义词', q: '「出发」的反义词是？', o: ['到达', '离开', '走路', '开始'], a: 0, why: '出发 ↔ 到达。' },
  { id: 'c17', t: '反义词', q: '「真」的反义词是？', o: ['假', '对', '好', '美'], a: 0, why: '真 ↔ 假。就像听写里的「真和假」！' },

  // 近义词
  { id: 'c18', t: '近义词', q: '「美丽」的近义词是？', o: ['漂亮', '丑陋', '干净', '可爱'], a: 0, why: '美丽 ≈ 漂亮。' },
  { id: 'c19', t: '近义词', q: '「立刻」的近义词是？', o: ['马上', '慢慢', '以后', '已经'], a: 0, why: '立刻 ≈ 马上 ≈ 立即。' },
  { id: 'c20', t: '近义词', q: '「害怕」的近义词是？', o: ['恐惧', '勇敢', '开心', '着急'], a: 0, why: '害怕 ≈ 恐惧（kǒng jù）。' },
  { id: 'c21', t: '近义词', q: '「帮助」的近义词是？', o: ['帮忙', '打扰', '欺负', '回答'], a: 0, why: '帮助 ≈ 帮忙。乐于助人是好品德！' },
  { id: 'c22', t: '近义词', q: '「仔细」的近义词是？', o: ['认真', '马虎', '随便', '粗心'], a: 0, why: '仔细 ≈ 认真 ≈ 细心。' },
  { id: 'c23', t: '近义词', q: '「发现」的近义词是？', o: ['找到', '丢失', '忘记', '躲藏'], a: 0, why: '发现 ≈ 找到 ≈ 发觉。' },

  // 偏旁
  { id: 'c24', t: '偏旁', q: '「河、海、湖」都有什么偏旁？', o: ['氵三点水', '亻单人旁', '扌提手旁', '木字旁'], a: 0, why: '三点水「氵」的字常和水有关：河、海、湖、洗、游。' },
  { id: 'c25', t: '偏旁', q: '「打、拍、提」都有什么偏旁？', o: ['扌提手旁', '氵三点水', '口字旁', '讠言字旁'], a: 0, why: '提手旁「扌」的字常和手的动作有关。' },
  { id: 'c26', t: '偏旁', q: '「吃、喝、叫」都有什么偏旁？', o: ['口字旁', '扌提手旁', '足字旁', '目字旁'], a: 0, why: '口字旁的字常和嘴巴有关：吃、喝、唱、叫。' },
  { id: 'c27', t: '偏旁', q: '「树、林、桥」都有什么偏旁？', o: ['木字旁', '禾木旁', '竹字头', '草字头'], a: 0, why: '木字旁的字常和树木有关。' },
  { id: 'c28', t: '偏旁', q: '「跑、跳、踢」都有什么偏旁？', o: ['足字旁', '走字旁', '扌提手旁', '口字旁'], a: 0, why: '足字旁「⻊」的字常和脚的动作有关。' },
  { id: 'c29', t: '偏旁', q: '「说、话、读」都有什么偏旁？', o: ['讠言字旁', '口字旁', '亻单人旁', '氵三点水'], a: 0, why: '言字旁「讠」的字常和说话有关。' },
  { id: 'c30', t: '偏旁', q: '「眼、睛、看」都和什么有关？', o: ['眼睛（目）', '耳朵（耳）', '手（扌）', '心（忄）'], a: 0, why: '目字旁的字常和眼睛有关。就像听写里的「圆圆的眼睛」！' },
  { id: 'c31', t: '偏旁', q: '「花、草、苹」都有什么偏旁？', o: ['艹草字头', '竹字头', '木字旁', '禾木旁'], a: 0, why: '草字头「艹」的字常和植物有关。' },

  // 选词填空
  { id: 'c32', t: '选词填空', q: '妈妈（　）在厨房里煮饭。', o: ['正', '才', '就', '再'], a: 0, why: '「正在」表示动作在进行中：妈妈正在煮饭。' },
  { id: 'c33', t: '选词填空', q: '外面下雨了，（　）我们不能去公园。', o: ['所以', '但是', '而且', '或者'], a: 0, why: '因为下雨（原因），所以不能去（结果）。' },
  { id: 'c34', t: '选词填空', q: '弟弟虽然很小，（　）很懂事。', o: ['但是', '所以', '因为', '如果'], a: 0, why: '「虽然……但是……」表示转折。' },
  { id: 'c35', t: '选词填空', q: '你可以喝果汁，（　）喝牛奶。', o: ['或者', '但是', '因为', '所以'], a: 0, why: '「或者」表示选择其中一个。就像「打扫客厅或者收拾房间」！' },
  { id: 'c36', t: '选词填空', q: '小明一边唱歌，（　）跳舞。', o: ['一边', '一起', '一下', '一直'], a: 0, why: '「一边……一边……」表示两个动作同时进行。' },
  { id: 'c37', t: '选词填空', q: '（　）明天天气好，我们就去海边。', o: ['如果', '虽然', '但是', '而且'], a: 0, why: '「如果……就……」表示假设。' },
  { id: 'c38', t: '选词填空', q: '这只小狗（　）可爱（　）聪明。', o: ['又……又……', '虽然……但是……', '因为……所以……', '一……就……'], a: 0, why: '「又……又……」表示同时有两个特点。' },
  { id: 'c39', t: '选词填空', q: '他（　）回到家，（　）开始做功课。', o: ['一……就……', '又……又……', '虽然……但是……', '或者……或者……'], a: 0, why: '「一……就……」表示一件事发生后马上发生另一件事。' },

  // 标点
  { id: 'c40', t: '标点', q: '「你今天去学校吗（　）」应该用什么标点？', o: ['？', '。', '！', '，'], a: 0, why: '问句的后面用问号「？」。' },
  { id: 'c41', t: '标点', q: '「哇，这里真漂亮（　）」应该用什么标点？', o: ['！', '？', '，', '、'], a: 0, why: '表示强烈的感情（惊讶、开心）用感叹号「！」。' },
  { id: 'c42', t: '标点', q: '「我喜欢苹果（　）香蕉和西瓜。」应该用什么标点？', o: ['、', '。', '？', '！'], a: 0, why: '并列的词语之间用顿号「、」。' },

  // 多音字 / 字词
  { id: 'c43', t: '多音字', q: '「长大」的「长」读什么？', o: ['zhǎng', 'cháng', 'zhāng', 'chàng'], a: 0, why: '长大 zhǎng dà；长短、长长的 cháng。就像「耳朵长长的」读 cháng。' },
  { id: 'c44', t: '多音字', q: '「快乐」的「乐」读什么？', o: ['lè', 'yuè', 'lù', 'luò'], a: 0, why: '快乐 lè；音乐 yuè。' },
  { id: 'c45', t: '多音字', q: '「睡觉」的「觉」读什么？', o: ['jiào', 'jué', 'jiǎo', 'xué'], a: 0, why: '睡觉 jiào；觉得 jué。' },
  { id: 'c46', t: '多音字', q: '「好奇」的「好」读什么？', o: ['hào', 'hǎo', 'háo', 'hāo'], a: 0, why: '好奇、爱好 hào；好人、你好 hǎo。保持好（hào）奇心吧！' },
  { id: 'c47', t: '词语', q: '「肚子饿」是什么意思？', o: ['想吃东西', '想睡觉', '肚子痛', '吃得太饱'], a: 0, why: '肚子饿 = hungry。' },
  { id: 'c48', t: '词语', q: '「捧腹大笑」是什么样子？', o: ['笑得用手捂着肚子', '哭得很伤心', '肚子很痛', '安静地微笑'], a: 0, why: '捧腹大笑：笑得太厉害，要用手捧着肚子。' },
  { id: 'c49', t: '词语', q: '「一心一意」是什么意思？', o: ['专心地做一件事', '有两个想法', '很粗心', '心情很好'], a: 0, why: '一心一意：心思都放在一件事上。' },
  { id: 'c50', t: '词语', q: '「七上八下」形容心情怎么样？', o: ['很紧张、不安', '很开心', '很生气', '很平静'], a: 0, why: '心里七上八下：像水桶在井里上上下下，形容心里很不安。' },
  { id: 'c51', t: '词语', q: '下面哪个词语形容天气？', o: ['晴朗', '勇敢', '诚实', '懂事'], a: 0, why: '晴朗：天空没有云，阳光很好。' },
  { id: 'c52', t: '词语', q: '「狼吞虎咽」形容什么？', o: ['吃得又快又急', '吃得很慢', '不想吃东西', '吃得很少'], a: 0, why: '狼吞虎咽：像狼和老虎一样吃得很快。慢慢吃对消化比较好哦！' },
  { id: 'c53', t: '词语', q: '下面哪一个是礼貌用语？', o: ['请问', '走开', '快点', '不要'], a: 0, why: '「请、谢谢、对不起、请问」都是礼貌用语。' },
  { id: 'c54', t: '词语', q: '「三心二意」的反义词是？', o: ['一心一意', '七上八下', '十全十美', '五颜六色'], a: 0, why: '三心二意（不专心）↔ 一心一意（很专心）。' },
  { id: 'c55', t: '词语', q: '「五颜六色」形容什么？', o: ['颜色很多', '数字很大', '人很多', '声音很大'], a: 0, why: '五颜六色：有很多不同的颜色，比如彩虹、花园。' },
  { id: 'c56', t: '句子', q: '哪一个句子是正确的？', o: ['我把功课做完了。', '功课把我做完了。', '我做完把功课了。', '把我功课做完了。'], a: 0, why: '「把」字句：谁 + 把 + 什么 + 怎么样。' },
  { id: 'c57', t: '句子', q: '哪一个句子是正确的？', o: ['小鸟在天空中飞。', '天空在小鸟中飞。', '小鸟飞在中天空。', '在天空小鸟中飞。'], a: 0, why: '谁 + 在哪里 + 做什么。' },
  { id: 'c58', t: '句子', q: '「弟弟被小狗吓哭了。」是谁哭了？', o: ['弟弟', '小狗', '妈妈', '不知道'], a: 0, why: '「被」字句：弟弟被吓哭了，哭的是弟弟。' },
  { id: 'c59', t: '量词', q: '一（　）汽车', o: ['辆', '只', '条', '本'], a: 0, why: '车子用「辆」：一辆汽车、一辆脚踏车。' },
  { id: 'c60', t: '反义词', q: '「胖」的反义词是？', o: ['瘦', '高', '矮', '大'], a: 0, why: '胖 ↔ 瘦。听写里有「胖胖的身体」！' }
];

// ── 好奇心问题 (Wonder questions) ───────────────────────────────────────────
// Open-ended, no grading. The child guesses first, then reveals the answer,
// then talks about it with a parent for a bonus star — the "陪伴" part.
export var WONDERS = [
  { q: '为什么天空是蓝色的？', en: 'Why is the sky blue?', a: '阳光里其实藏着彩虹的所有颜色。蓝色的光最容易被空气「弹来弹去」，散满整个天空，所以我们看到的天空是蓝色的。', talk: '日落的时候天空为什么变成橙色？一起猜一猜！' },
  { q: '为什么猫的眼睛在晚上会发亮？', en: 'Why do cats\' eyes glow at night?', a: '猫的眼睛后面有一层像镜子的东西，会把光反射回来。这样它们在暗的地方也看得更清楚。', talk: '你觉得还有哪些动物晚上看得很清楚？' },
  { q: '如果没有月亮，会怎么样？', en: 'What if there were no Moon?', a: '月亮的引力会拉动海水，形成潮汐（涨潮、退潮）。没有月亮，海边的潮汐会变得很小，夜晚也会暗很多。', talk: '去海边的时候，留意一下潮水是涨还是退？' },
  { q: '为什么洋葱会让我们流眼泪？', en: 'Why do onions make us cry?', a: '切洋葱时，会放出一种气体，跑进眼睛后会刺激眼睛，眼睛就流泪来把它冲走。', talk: '下次切洋葱时，用冷水泡一泡，看看会不会好一点？' },
  { q: '为什么新加坡没有春夏秋冬？', en: 'Why doesn\'t Singapore have four seasons?', a: '新加坡很靠近赤道，太阳一年到头都差不多从头顶照下来，所以天天都很热，只有雨季和比较干的季节。', talk: '你最想去哪个有雪的国家？为什么？' },
  { q: '蚂蚁为什么排成一条线走路？', en: 'Why do ants walk in a line?', a: '蚂蚁找到食物后，会在路上留下一种气味（信息素）。其他蚂蚁闻着气味走，就排成一条线了！', talk: '找一找家附近的蚂蚁，看看它们在搬什么？' },
  { q: '为什么我们会打哈欠？', en: 'Why do we yawn?', a: '科学家还在研究！有人认为打哈欠能让脑子「凉快」一点、清醒一点。而且打哈欠会传染哦！', talk: '试试看：你打一个哈欠，爸爸妈妈会不会跟着打？' },
  { q: '鱼会睡觉吗？', en: 'Do fish sleep?', a: '会的！鱼没有眼皮，所以睡觉时眼睛是张开的。它们会安静地浮着或躲起来休息。', talk: '你觉得长颈鹿每天睡多久？（答案：很少，大约只有几个小时！）' },
  { q: '为什么彩虹是弯的？', en: 'Why is a rainbow curved?', a: '阳光照进很多小水滴，再被反射出来。从你眼睛看过去，这些光排成一个圆圈，地面挡住了下半部分，所以你看到一个弯弯的拱形。', talk: '用喷水器背对太阳喷水，能不能自己做一道彩虹？' },
  { q: '为什么冰会浮在水上？', en: 'Why does ice float?', a: '水结成冰时会「变胖」（体积变大），同样大小的冰比水轻，所以冰会浮起来。', talk: '在杯子里放冰块，看看冰块有多少露出水面？' },
  { q: '为什么我们会有影子？', en: 'Why do we have shadows?', a: '光是直直地走的。我们的身体挡住了光，光照不到的地方就变暗，那就是影子。', talk: '早上、中午、傍晚，你的影子长短一样吗？去观察一下！' },
  { q: '为什么蜜蜂要采花蜜？', en: 'Why do bees collect nectar?', a: '蜜蜂把花蜜带回蜂巢，做成蜂蜜，当作冬天和下雨天的食物。同时它们也帮花传播花粉。', talk: '如果世界上没有蜜蜂，我们还会有水果吃吗？' },
  { q: '为什么我们的手指泡水后会皱皱的？', en: 'Why do fingers wrinkle in water?', a: '科学家发现，这可能是身体故意的！皱皱的手指在湿的时候更容易抓住东西，就像轮胎的花纹。', talk: '洗澡后比一比：皱皱的手指拿湿的东西会不会比较稳？' },
  { q: '为什么天上会打雷？', en: 'Why is there thunder?', a: '闪电非常非常热，会让旁边的空气突然膨胀，发出「轰隆」的巨响，那就是雷声。', talk: '看到闪电后数一数几秒才听到雷声？数字越小，雷雨越近！' },
  { q: '恐龙为什么会消失？', en: 'Why did the dinosaurs disappear?', a: '大约6600万年前，一颗巨大的小行星撞到地球，天气变得很糟糕，很多恐龙都活不下去了。不过，鸟类其实就是恐龙的后代哦！', talk: '你觉得哪一种鸟最像恐龙？' },
  { q: '为什么我们需要睡觉？', en: 'Why do we need sleep?', a: '睡觉时，身体会长高、修复，大脑会整理今天学到的东西，把它们变成记忆。所以睡得好，学得好！', talk: '你昨晚睡了几个小时？小学生每天要睡9到12个小时哦。' },
  { q: '为什么海水是咸的？', en: 'Why is the sea salty?', a: '雨水流过石头和泥土时，带走了一点点盐，最后流进大海。几百万年来，盐越积越多，海水就变咸了。', talk: '在家试试：盐水里放一个鸡蛋，和清水里比，有什么不同？' },
  { q: '变色龙为什么会变颜色？', en: 'Why do chameleons change colour?', a: '变色龙的皮肤里有特别的细胞，会改变反光的方式。它们变色主要是为了表达心情和调节体温，不只是为了躲起来。', talk: '如果你能变颜色，开心的时候会是什么颜色？' },
  { q: '为什么我们会听到自己的回声？', en: 'Why do we hear echoes?', a: '声音碰到墙或山会反弹回来，再进入我们的耳朵，那就是回声。', talk: '在楼梯间或隧道里轻轻叫一声，听听有没有回声？' },
  { q: '星星为什么会一闪一闪？', en: 'Why do stars twinkle?', a: '星光要穿过地球上一层层流动的空气，光被弄得歪来歪去，所以看起来一闪一闪的。', talk: '今晚一起抬头找一找最亮的星星！' },
  { q: '为什么叶子是绿色的？', en: 'Why are leaves green?', a: '叶子里有「叶绿素」，它吸收阳光来帮植物做食物，但不吸收绿色的光，把绿光反射出来，所以我们看到绿色。', talk: '为什么有些国家的叶子秋天会变成红色和黄色？' },
  { q: '蜘蛛为什么不会被自己的网粘住？', en: 'Why don\'t spiders get stuck in their own webs?', a: '蜘蛛网上不是每条丝都黏，蜘蛛知道走哪些不黏的丝，而且它们的脚上有细毛，不容易被粘住。', talk: '找一找家附近有没有蜘蛛网？它是什么形状？' },
  { q: '为什么气球放手会飞走？', en: 'Why does a balloon fly when you let go?', a: '气球里的空气被挤着，放手后空气冲出来往后推，气球就被推着往前飞——火箭也是这个道理！', talk: '吹一个气球放开它，它会往哪个方向飞？' },
  { q: '为什么我们的心会「扑通扑通」跳？', en: 'Why does our heart beat?', a: '心脏是一个强壮的肌肉泵，每跳一下就把血液送到全身，带去氧气和养分。', talk: '跳绳30下之后，摸摸心跳，和休息时比快了多少？' },
  { q: '为什么企鹅不会冷？', en: 'Why don\'t penguins get cold?', a: '企鹅有厚厚的脂肪，还有很多层紧密的羽毛，像穿着防水的羽绒服。它们还会挤在一起取暖！', talk: '新加坡的动物园里，企鹅住在什么样的地方？' },
  { q: '为什么吃太多糖对牙齿不好？', en: 'Why is too much sugar bad for teeth?', a: '嘴巴里的细菌很爱吃糖，吃了以后会产生酸，酸会慢慢把牙齿弄出小洞（蛀牙）。', talk: '今晚刷牙的时候，计时刷够两分钟！' },
  { q: '为什么飞机那么重却能飞？', en: 'How can heavy planes fly?', a: '飞机的翅膀形状很特别，飞得很快时，空气会把翅膀往上托，这股力量叫做「升力」。', talk: '折一架纸飞机，试试改变翅膀的形状，哪一架飞得最远？' },
  { q: '为什么我们会做梦？', en: 'Why do we dream?', a: '睡觉时大脑还在工作，整理白天的事情和感受。科学家认为做梦可能帮助我们记住事情和处理心情。', talk: '你记得最好玩的一个梦是什么？' },
  { q: '为什么榴莲那么臭（香）？', en: 'Why does durian smell so strong?', a: '榴莲的味道是为了吸引森林里的动物来吃它，把种子带到别的地方去种。有人觉得香，有人觉得臭！', talk: '你觉得榴莲是香还是臭？家里每个人投一票！' },
  { q: '为什么有的东西会生锈？', en: 'Why do things rust?', a: '铁遇到空气和水，会慢慢变成红褐色的铁锈。所以铁做的东西要保持干燥，或者涂上油漆。', talk: '家里有没有生锈的东西？它是不是常常碰到水？' }
];

// ── MATHEMATICS (procedurally generated, never runs out) ────────────────────
// Each generator returns { t, q, o: [4 strings], a: 0, why }.
// daily.js shuffles the options before showing them, exactly like bank items.

function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmt(n) { return n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n); }
function money(c) { return '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0'); }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

// Build 3 distinct wrong options from candidates, filling with ±offsets if needed.
function withDistractors(correct, candidates, toStr) {
  toStr = toStr || String;
  var seen = {}; seen[toStr(correct)] = true;
  var out = [toStr(correct)];
  var pool = candidates.slice();
  var bump = 1;
  while (out.length < 4) {
    var c = pool.length ? pool.shift() : correct + (bump % 2 ? bump : -bump) * (Math.max(1, Math.round(Math.abs(correct) / 20)));
    if (!pool.length) bump++;
    if (typeof c === 'number' && c < 0) continue;
    var s = toStr(c);
    if (seen[s]) continue;
    seen[s] = true;
    out.push(s);
  }
  return out;
}

var PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands'];

export var MATH_TOPICS = {
  placeValue: function() {
    var n = rnd(1000, 9999);
    var digits = String(n).split('').map(Number);
    var pos = rnd(0, 3); // index from the left: 0 = thousands
    while (digits[pos] === 0) pos = rnd(0, 3);
    var place = 3 - pos;
    var value = digits[pos] * Math.pow(10, place);
    var cands = [0, 1, 2, 3].filter(function(p) { return p !== place; }).map(function(p) { return digits[pos] * Math.pow(10, p); });
    return {
      t: 'Place value',
      q: 'In ' + fmt(n) + ', what is the VALUE of the digit ' + digits[pos] + ' in the ' + PLACE_NAMES[place] + ' place?',
      o: withDistractors(value, cands, fmt), a: 0,
      why: 'The ' + digits[pos] + ' is in the ' + PLACE_NAMES[place] + ' place, so it stands for ' + digits[pos] + ' × ' + Math.pow(10, place) + ' = ' + fmt(value) + '.'
    };
  },
  addition: function() {
    var a = rnd(1200, 6500), b = rnd(300, 9999 - a);
    var s = a + b;
    return {
      t: 'Addition', q: fmt(a) + ' + ' + fmt(b) + ' = ?',
      o: withDistractors(s, [s + 10, s - 100, s + 1000, s - 10]), a: 0,
      why: 'Add ones, tens, hundreds, then thousands — and remember to regroup when a column adds up to 10 or more.'
    };
  },
  subtraction: function() {
    var a = rnd(3000, 9999), b = rnd(500, a - 200);
    var d = a - b;
    return {
      t: 'Subtraction', q: fmt(a) + ' − ' + fmt(b) + ' = ?',
      o: withDistractors(d, [d + 10, d - 100, d + 100, d - 10]), a: 0,
      why: 'Check by adding back: ' + fmt(d) + ' + ' + fmt(b) + ' = ' + fmt(a) + ' ✓'
    };
  },
  timesTables: function() {
    var a = pick([6, 7, 8, 9]), b = rnd(2, 12);
    var p = a * b;
    return {
      t: 'Times tables', q: a + ' × ' + b + ' = ?',
      o: withDistractors(p, [p + a, p - a, p + 1, p - 2]), a: 0,
      why: a + ' × ' + b + ' is ' + b + ' groups of ' + a + '. Tip: ' + a + ' × ' + b + ' = ' + a + ' × ' + (b - 1) + ' + ' + a + ' = ' + (p - a) + ' + ' + a + ' = ' + p + '.'
    };
  },
  multiply: function() {
    var a = rnd(23, 499), b = rnd(3, 9);
    var p = a * b;
    return {
      t: 'Multiplication', q: a + ' × ' + b + ' = ?',
      o: withDistractors(p, [p + b, p - 10, p + 100, (a + 1) * b + 10]), a: 0,
      why: 'Split it up: ' + a + ' × ' + b + ' = ' + (Math.floor(a / 10) * 10) + ' × ' + b + ' + ' + (a % 10) + ' × ' + b + ' = ' + (Math.floor(a / 10) * 10 * b) + ' + ' + ((a % 10) * b) + ' = ' + p + '.'
    };
  },
  division: function() {
    var d = rnd(3, 9), q = rnd(4, 30), r = rnd(0, d - 1);
    var n = d * q + r;
    var right = q + ' R ' + r;
    var cands = [(q + 1) + ' R ' + r, q + ' R ' + ((r + 1) % d), (q - 1) + ' R ' + (r + d > 9 ? r : r + d), q + ' R ' + (d)];
    var out = [right];
    for (var i = 0; i < cands.length && out.length < 4; i++) if (out.indexOf(cands[i]) === -1) out.push(cands[i]);
    while (out.length < 4) { var x = (q + out.length + 1) + ' R ' + r; if (out.indexOf(x) === -1) out.push(x); }
    return {
      t: 'Division', q: n + ' ÷ ' + d + ' = ?', o: out, a: 0,
      why: d + ' × ' + q + ' = ' + (d * q) + ', and ' + n + ' − ' + (d * q) + ' = ' + r + ' left over. The remainder must be smaller than ' + d + '.'
    };
  },
  money: function() {
    var priceC = Math.round(rnd(150, 950) / 5) * 5;
    var paid = pick([1000, 2000, 5000]);
    var change = paid - priceC;
    var item = pick(['a storybook', 'a box of crayons', 'a bowl of noodles', 'a water bottle', 'a toy car']);
    return {
      t: 'Money',
      q: 'Owen buys ' + item + ' for ' + money(priceC) + '. He pays with a ' + money(paid).replace('.00', '') + ' note. How much change does he get?',
      o: withDistractors(change, [change + 100, change - 50, change + 10, change - 100], money), a: 0,
      why: money(paid) + ' − ' + money(priceC) + ' = ' + money(change) + '. Tip: count up from ' + money(priceC) + ' to the next dollar first.'
    };
  },
  measurement: function() {
    var kind = pick(['len', 'mass', 'vol', 'km']);
    var big = rnd(1, 9), small, unitB, unitS, factor;
    if (kind === 'len') { small = rnd(5, 95); unitB = 'm'; unitS = 'cm'; factor = 100; }
    else if (kind === 'mass') { small = rnd(5, 950); unitB = 'kg'; unitS = 'g'; factor = 1000; }
    else if (kind === 'vol') { small = rnd(5, 950); unitB = 'ℓ'; unitS = 'ml'; factor = 1000; }
    else { small = rnd(5, 950); unitB = 'km'; unitS = 'm'; factor = 1000; }
    var total = big * factor + small;
    var wrong1 = Number(String(big) + String(small)); // the classic mistake: just sticking digits together
    return {
      t: 'Measurement', q: big + ' ' + unitB + ' ' + small + ' ' + unitS + ' = ? ' + unitS,
      o: withDistractors(total, [wrong1, big * factor * 10 + small, big * (factor / 10) + small, total + factor]), a: 0,
      why: '1 ' + unitB + ' = ' + factor + ' ' + unitS + ', so ' + big + ' ' + unitB + ' = ' + (big * factor) + ' ' + unitS + '. Then ' + (big * factor) + ' + ' + small + ' = ' + total + ' ' + unitS + '.'
    };
  },
  time: function() {
    var startH = pick([7, 8, 9, 10, 11, 13, 14, 15, 16, 17]), m = pick([0, 10, 15, 20, 30, 40, 45]);
    var add = pick([25, 35, 40, 45, 50, 55, 70, 85]);
    function show(hh, mm) {
      var ampm = hh >= 12 ? 'p.m.' : 'a.m.';
      var h12 = hh % 12 === 0 ? 12 : hh % 12;
      return h12 + '.' + String(mm).padStart(2, '0') + ' ' + ampm;
    }
    var totalMin = startH * 60 + m + add;
    var endH = Math.floor(totalMin / 60), endM = totalMin % 60;
    var right = show(endH, endM);
    var cands = [show(endH, (endM + 10) % 60), show(endH + 1, endM), show(Math.max(0, endH - 1), endM), show(endH, (endM + 50) % 60)];
    var out = [right];
    for (var i = 0; i < cands.length && out.length < 4; i++) if (out.indexOf(cands[i]) === -1) out.push(cands[i]);
    while (out.length < 4) out.push(show(endH + out.length, endM));
    var addTxt = add >= 60 ? '1 h ' + (add - 60) + ' min' : add + ' min';
    return {
      t: 'Time',
      q: 'A lesson starts at ' + show(startH, m) + ' and lasts ' + addTxt + '. What time does it end?',
      o: out, a: 0,
      why: 'Count on: ' + show(startH, m) + ' + ' + addTxt + ' → ' + right + ' (remember: 60 minutes = 1 hour)'
    };
  },
  fractionEquiv: function() {
    var den = pick([2, 3, 4, 5]), num = rnd(1, den - 1), k = rnd(2, 4);
    var bigDen = den * k, bigNum = num * k;
    return {
      t: 'Fractions', q: num + '/' + den + ' = ?/' + bigDen,
      o: withDistractors(bigNum, [bigNum + 1, num + k, bigNum - 1, bigDen - bigNum]), a: 0,
      why: 'The bottom was multiplied by ' + k + ' (' + den + ' × ' + k + ' = ' + bigDen + '), so multiply the top by ' + k + ' too: ' + num + ' × ' + k + ' = ' + bigNum + '.'
    };
  },
  fractionAdd: function() {
    var den = pick([5, 6, 7, 8, 9, 10, 12]);
    var a = rnd(1, den - 2), b = rnd(1, den - 1 - a);
    var s = a + b;
    var g = gcd(s, den);
    var simplest = (s / g) + '/' + (den / g);
    var raw = s + '/' + den;
    var cands = [s + '/' + (den * 2), (s + 1) + '/' + den, a + '/' + (den + b)];
    if (g > 1) cands.unshift(raw);
    var out = [g > 1 ? simplest : raw];
    for (var i = 0; i < cands.length && out.length < 4; i++) if (out.indexOf(cands[i]) === -1) out.push(cands[i]);
    return {
      t: 'Fractions',
      q: a + '/' + den + ' + ' + b + '/' + den + ' = ?' + (g > 1 ? ' (in simplest form)' : ''),
      o: out, a: 0,
      why: 'Same denominator → just add the numerators: ' + a + ' + ' + b + ' = ' + s + ', giving ' + raw + '.' + (g > 1 ? ' Divide top and bottom by ' + g + ' → ' + simplest + '.' : '')
    };
  },
  areaPerimeter: function() {
    var l = rnd(3, 12), w = rnd(2, l);
    var askArea = Math.random() < .5;
    var area = l * w, per = 2 * (l + w);
    return askArea ? {
      t: 'Area', q: 'A rectangle is ' + l + ' cm long and ' + w + ' cm wide. What is its AREA?',
      o: withDistractors(area, [per, l + w, area + l], function(x) { return x + ' cm²'; }), a: 0,
      why: 'Area = length × breadth = ' + l + ' × ' + w + ' = ' + area + ' cm². (Perimeter would be ' + per + ' cm — the distance around.)'
    } : {
      t: 'Perimeter', q: 'A rectangle is ' + l + ' cm long and ' + w + ' cm wide. What is its PERIMETER?',
      o: withDistractors(per, [area, l + w, per + 2], function(x) { return x + ' cm'; }), a: 0,
      why: 'Perimeter = all 4 sides added: ' + l + ' + ' + w + ' + ' + l + ' + ' + w + ' = ' + per + ' cm.'
    };
  },
  pattern: function() {
    var step = pick([25, 50, 100, 250, 500, 1000]) * (Math.random() < .3 ? -1 : 1);
    var start = step > 0 ? rnd(1, 40) * 50 : rnd(100, 160) * 50;
    var seq = [0, 1, 2, 3].map(function(i) { return start + i * step; });
    var nextVal = start + 4 * step;
    return {
      t: 'Number patterns', q: 'What comes next?  ' + seq.map(fmt).join(', ') + ', ___',
      o: withDistractors(nextVal, [nextVal + step, nextVal - Math.abs(step) / 5 * 2, start + 3 * step + 10], fmt), a: 0,
      why: 'Each number ' + (step > 0 ? 'goes up' : 'goes down') + ' by ' + Math.abs(step) + '. ' + fmt(seq[3]) + (step > 0 ? ' + ' : ' − ') + Math.abs(step) + ' = ' + fmt(nextVal) + '.'
    };
  },
  wordProblem: function() {
    var kind = pick(['groups', 'share', 'twoStep']);
    if (kind === 'groups') {
      var boxes = rnd(4, 9), each = rnd(6, 24);
      var thing = pick([['boxes', 'pencils'], ['packets', 'stickers'], ['bags', 'marbles'], ['trays', 'cupcakes']]);
      var ans = boxes * each;
      return {
        t: 'Word problem', q: 'There are ' + boxes + ' ' + thing[0] + '. Each has ' + each + ' ' + thing[1] + '. How many ' + thing[1] + ' are there altogether?',
        o: withDistractors(ans, [boxes + each, ans - each, ans + boxes]), a: 0,
        why: 'Equal groups → multiply: ' + boxes + ' × ' + each + ' = ' + ans + '.'
      };
    }
    if (kind === 'share') {
      var kids = rnd(3, 9), per = rnd(5, 15);
      var total = kids * per;
      return {
        t: 'Word problem', q: 'A teacher shares ' + total + ' sweets equally among ' + kids + ' children. How many sweets does each child get?',
        o: withDistractors(per, [per + 1, per - 1, total - kids]), a: 0,
        why: 'Share equally → divide: ' + total + ' ÷ ' + kids + ' = ' + per + '. Check: ' + kids + ' × ' + per + ' = ' + total + ' ✓'
      };
    }
    var had = rnd(300, 900), gave = rnd(50, 200), got = rnd(50, 300);
    var left = had - gave + got;
    return {
      t: 'Word problem', q: 'Mei had ' + had + ' beads. She gave away ' + gave + ' beads and then bought ' + got + ' more. How many beads does she have now?',
      o: withDistractors(left, [had - gave - got, had + gave + got, had - gave]), a: 0,
      why: 'Two steps: ' + had + ' − ' + gave + ' = ' + (had - gave) + ', then ' + (had - gave) + ' + ' + got + ' = ' + left + '.'
    };
  }
};

export var MATH_TOPIC_LABELS = {
  placeValue: 'Place value', addition: 'Addition', subtraction: 'Subtraction', timesTables: 'Times tables',
  multiply: 'Multiplication', division: 'Division', money: 'Money', measurement: 'Measurement', time: 'Time',
  fractionEquiv: 'Fractions', fractionAdd: 'Adding fractions', areaPerimeter: 'Area & perimeter',
  pattern: 'Number patterns', wordProblem: 'Word problems'
};

// Weekday focus so the week has rhythm (and the child can guess what's coming):
// one "warm-up" from times tables, one from today's focus, one mixed.
// Index = Date.getDay() (0 = Sunday).
export var MATH_FOCUS = [
  ['wordProblem', 'money'],                 // Sun
  ['placeValue', 'pattern'],                // Mon
  ['addition', 'subtraction'],              // Tue
  ['multiply', 'division'],                 // Wed
  ['measurement', 'time'],                  // Thu
  ['fractionEquiv', 'fractionAdd'],         // Fri
  ['areaPerimeter', 'wordProblem']          // Sat
];

// ── REWARDS + BADGES ────────────────────────────────────────────────────────
// Real-life rewards the child can exchange stars for. Parents: edit freely.
// Rough earning rate: ~12–17 ⭐ on a full day, so the cheapest reward takes
// about 2 days and the biggest about a month — short-term wins plus a
// long-term goal to save up for.
export var REWARDS = [
  { id: 'r1', icon: '🎮', name: '15 分钟游戏时间', cost: 25 },
  { id: 'r2', icon: '📺', name: '看一集动画片', cost: 25 },
  { id: 'r3', icon: '🍦', name: '一个冰淇淋', cost: 40 },
  { id: 'r4', icon: '🌙', name: '晚睡 15 分钟', cost: 50 },
  { id: 'r5', icon: '🛝', name: '周末去公园 / 游乐场', cost: 80 },
  { id: 'r6', icon: '📚', name: '挑一本新书', cost: 100 },
  { id: 'r7', icon: '🧸', name: '一个小玩具', cost: 200 },
  { id: 'r8', icon: '🎁', name: '神秘大礼物', cost: 400 }
];

// kind: 'streak' (consecutive days) or 'days' (total days completed).
export var BADGES = [
  { id: 'b_d1', kind: 'days', n: 1, icon: '🚀', name: '第一次出发' },
  { id: 'b_s3', kind: 'streak', n: 3, icon: '🔥', name: '连续 3 天' },
  { id: 'b_s7', kind: 'streak', n: 7, icon: '⭐', name: '一周小达人' },
  { id: 'b_d10', kind: 'days', n: 10, icon: '🌟', name: '累计 10 天' },
  { id: 'b_s14', kind: 'streak', n: 14, icon: '💪', name: '连续两周' },
  { id: 'b_s30', kind: 'streak', n: 30, icon: '🏆', name: '一个月冠军' },
  { id: 'b_d50', kind: 'days', n: 50, icon: '🎖️', name: '累计 50 天' },
  { id: 'b_s60', kind: 'streak', n: 60, icon: '👑', name: '连续 60 天' },
  { id: 'b_d100', kind: 'days', n: 100, icon: '💯', name: '百日学霸' },
  { id: 'b_d200', kind: 'days', n: 200, icon: '🌈', name: '累计 200 天' },
  { id: 'b_d365', kind: 'days', n: 365, icon: '🪐', name: '一整年！' }
];

// Growth tree: total days completed → stage.
export var TREE_STAGES = [
  { n: 0, icon: '🌰', name: '一颗种子' },
  { n: 1, icon: '🌱', name: '发芽了' },
  { n: 5, icon: '🌿', name: '小幼苗' },
  { n: 15, icon: '🪴', name: '小盆栽' },
  { n: 30, icon: '🌳', name: '小树' },
  { n: 60, icon: '🌸', name: '开花了' },
  { n: 100, icon: '🍎', name: '结果了' },
  { n: 200, icon: '🏝️', name: '一片森林' }
];

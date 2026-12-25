"""Facts, photos and quizzes for all seven stops. Edit the words here, then run: python3 build.py
photo: file in photos/, crop (left, top, right, bottom as fractions) or None, title, fact, picture description for blind children
quiz: photo number shown (0 = first), question, answers, number of the right answer (0 = first), hint, why
Photo credits are in credits.json."""

LESSONS = {
 'taj': dict(photos=[
  ('taj0', None, 'The front of the Taj Mahal', 'The Taj Mahal is a tomb, not a palace. Emperor Shah Jahan built it in memory of his wife, Mumtaz Mahal. Work began in about 1632.', 'White marble tomb with a large dome and four towers, seen across the garden pool'),
  ('taj1', None, 'The river side', 'The Yamuna river flows right behind the Taj Mahal. Can you see the two red buildings? One is a mosque, and the other is its matching twin.', 'Taj Mahal seen across the Yamuna river, with two buffalo grazing in front'),
  ('taj2', None, 'The Great Gate', 'Visitors walk through this gate to reach the garden. It is made of red sandstone, and the white bands around the arch carry beautiful Arabic writing.', 'Tall red sandstone gate with a white decorated arch and visitors in front'),
  ('taj3', (.12, .13, .88, .72), 'Flowers made of stone', 'Look closely: these flowers are not painted. Craftsmen cut small pieces of coloured stone and fitted them into the white marble.', 'Red, green and yellow stone flowers set into white marble above an arch'),
  ('taj4', (0, 0, 1, .97), 'A minaret', 'Four tall towers, called minarets, stand around the tomb. They lean outwards a little. It is said this was done so they would fall away from the tomb in an earthquake.', 'Tall marble tower with three balconies in morning light'),
 ], quiz=[
  (0, 'Why did Shah Jahan build the Taj Mahal?', ['As a palace to live in', 'In memory of his wife', 'As a fort for his army'], 1, 'Think about the person he wanted to remember.', 'He built it in memory of Mumtaz Mahal.'),
  (1, 'Which river flows behind the Taj Mahal?', ['Yamuna', 'Ganga', 'Narmada'], 0, 'Its name starts with the letter Y.', 'The Yamuna flows right behind it.'),
  (3, 'How were these flowers made?', ['With paint', 'With paper', 'With coloured stones'], 2, 'They are hard and smooth, and rain does not wash them off.', 'Coloured stones were cut and fitted into the marble.'),
 ]),
 'wall': dict(photos=[
  ('wall0', None, 'The Great Wall', 'The Great Wall was built to protect China from attacks from the north. It is not one wall. It is many walls, built over about 2,000 years.', 'Stone wall with steps leading up to a watchtower under a blue sky'),
  ('wall1', None, 'Over the mountains', 'The wall climbs up and down steep hills. From high ground, guards could see people coming from far away.', 'The wall winding over hills covered in autumn trees'),
  ('wall2', None, 'A road on top', 'The top of the wall is flat and wide like a road. Soldiers could walk along it quickly from one tower to the next.', 'Wide paved path on top of the wall with brick sides'),
  ('wall3', None, 'Inside a watchtower', 'Soldiers kept watch, rested and stored food inside towers like this one. The thick walls kept them safe.', 'Dark brick passage with arches inside a watchtower'),
  ('wall4', None, 'Sending a message', 'There were no phones, so guards sent warnings from tower to tower. They used smoke in the day and fire at night.', 'Two watchtowers on a hillside joined by the wall'),
 ], quiz=[
  (0, 'Why was the Great Wall built?', ['To keep out attackers', 'To hold back the sea', 'For running races'], 0, 'Think about why a home has strong walls.', 'It was built to protect China from attacks.'),
  (4, 'How did guards send a warning in the day?', ['With phones', 'With smoke', 'With letters'], 1, 'You can see it rising in the sky from far away.', 'They used smoke in the day and fire at night.'),
  (3, 'Who used the watchtowers?', ['Kings', 'Farmers', 'Soldiers'], 2, 'They kept watch and guarded the wall.', 'Soldiers kept watch, rested and stored food there.'),
 ]),
 'petra': dict(photos=[
  ('petra0', None, 'The Treasury', 'This is about 2,000 years old. It is called the Treasury, but it was probably a tomb for a king. It was carved straight into the cliff.', 'Tall building front with columns, carved into a sandstone cliff'),
  ('petra1', None, 'The secret way in', 'To reach Petra, you walk through a narrow gap between high cliffs. It is called the Siq, and it is more than one kilometre long.', 'Narrow path between very tall orange cliffs'),
  ('petra2', None, 'The theatre', 'People sat on these stone steps to watch shows. Thousands of people could fit here. The seats were cut out of the rock too.', 'Curved rows of stone seats cut into a rocky hill'),
  ('petra3', None, 'The Monastery', 'This is one of the biggest buildings in Petra. Visitors climb about 800 steps to see it.', 'Huge carved building front on a rocky hill under a blue sky'),
  ('petra4', None, 'Coloured rock', 'Petra is called the Rose City because of its pink and red rock. The rock is sandstone, which is made from sand pressed together over a very long time.', 'Striped pink, red and white rock with carved openings'),
 ], quiz=[
  (0, 'How was the Treasury made?', ['Built with bricks', 'Carved into the cliff', 'Made of wood'], 1, 'Look at the rock around it. Is it joined on?', 'It was carved straight into the cliff.'),
  (1, 'What is the Siq?', ['A narrow path between cliffs', 'A river', 'A kind of food'], 0, 'You walk through it to reach Petra.', 'The Siq is the narrow way in.'),
  (4, 'Why is Petra called the Rose City?', ['It has rose gardens', 'It smells of roses', 'Its rock is pink and red'], 2, 'Look at the colours in this photo.', 'The rock is pink and red, like a rose.'),
 ]),
 'colosseum': dict(photos=[
  ('colosseum0', None, 'The Colosseum', 'The Colosseum was opened in the year 80, almost 2,000 years ago. The Romans built it for big shows. It is made of stone, brick and concrete.', 'Huge round stone building with rows of arches, taller on one side'),
  ('colosseum1', None, 'From the sky', 'From above you can see its shape. It is not a circle. It is an oval, like an egg.', 'The oval Colosseum seen from the air with roads around it'),
  ('colosseum2', None, 'The arena', 'The shows happened in the middle. Fighters called gladiators fought here. Part of the floor is gone, so you can see the walls of rooms and tunnels under it.', 'Inside the Colosseum, with visitors on the part of the floor that is left and walls of old rooms behind'),
  ('colosseum3', None, 'Arches everywhere', 'Arches are strong and use less stone. The building had about 80 entrances, so a huge crowd could get in and out quickly.', 'Long passage with one stone arch behind another'),
  ('colosseum4', None, 'The seats', 'About 50,000 people could watch a show. Important people sat near the front, and poorer people sat high up.', 'Rows of white stone seats'),
 ], quiz=[
  (0, 'What was the Colosseum used for?', ['Big shows', 'Growing food', 'Keeping ships'], 0, 'Thousands of people sat down to watch.', 'The Romans built it for big shows.'),
  (1, 'What shape is the Colosseum?', ['A square', 'A triangle', 'An oval'], 2, 'It is the shape of an egg.', 'It is an oval.'),
  (2, 'What were the fighters called?', ['Pirates', 'Gladiators', 'Knights'], 1, 'The word starts with the letter G.', 'They were called gladiators.'),
 ]),
 'christ': dict(photos=[
  ('christ0', None, 'Christ the Redeemer', 'This statue of Jesus stands above the city of Rio de Janeiro in Brazil. It is 30 metres tall, about as high as a 10-floor building. It stands on a base 8 metres high.', 'Tall pale statue with arms stretched wide, and visitors at its feet'),
  ('christ1', None, 'Building the statue', 'Building took about nine years, from 1922 to 1931. Workers had to carry everything up the mountain.', 'Old brown photo of the half-built statue inside a frame of poles'),
  ('christ2', None, 'A giant hand', 'The statue is made of strong concrete. It is covered with thousands of small pieces of a stone called soapstone.', 'Close view of the large stone hand and sleeve'),
  ('christ3', None, 'On top of a mountain', 'The mountain is called Corcovado. It is about 700 metres high, so sometimes the clouds are below the statue.', 'The statue on a mountain top above the clouds'),
  ('christ4', (0, 0, 1, .8), 'The view', 'Visitors come up by train or by road. From the top they can see the city, the sea and Sugarloaf Mountain.', 'Visitors looking out over the bay and a steep round mountain'),
 ], quiz=[
  (0, 'Which city is below the statue?', ['Paris', 'Rio de Janeiro', 'New Delhi'], 1, 'The city is in Brazil.', 'It stands above Rio de Janeiro.'),
  (3, 'Why are the clouds below the statue?', ['It is on a high mountain', 'It is flying', 'The clouds are painted'], 0, 'Think about where the statue stands.', 'Corcovado mountain is about 700 metres high.'),
  (2, 'What covers the outside of the statue?', ['Gold', 'Wood', 'Small pieces of stone'], 2, 'It is called soapstone.', 'Thousands of small pieces of soapstone cover it.'),
 ]),
 'machu': dict(photos=[
  ('machu0', None, 'Machu Picchu', 'The Inca people built this town in the mountains of Peru in the 1400s, almost 600 years ago. It is about 2,400 metres above the sea.', 'Stone town on a green ridge with a steep mountain behind it'),
  ('machu1', None, 'Farming on steps', 'It is hard to farm on a steep hill, so the Inca made flat steps called terraces. The terraces also stop the soil from sliding down.', 'Many green steps with stone walls on a hillside'),
  ('machu2', None, 'The Temple of the Sun', 'The Sun was very important to the Inca. This temple has a curved wall, and one window lines up with the sunrise in June.', 'Curved stone wall of a small temple with terraces behind'),
  ('machu3', None, 'Walls that fit', 'The Inca cut stones to fit closely together. In their best walls they used no mortar at all, which is the paste that holds bricks together.', 'Narrow street between old stone walls'),
  ('machu4', None, 'Life in the town', 'Several hundred people lived here. The houses had roofs made of grass. The roofs are gone now, but you can still see the walls. Can you spot the llama?', 'A llama resting on the grass, with stone steps and houses behind'),
 ], quiz=[
  (0, 'Who built Machu Picchu?', ['The Romans', 'The Inca', 'The Mughals'], 1, 'They lived in the mountains of Peru.', 'The Inca people built it in the 1400s.'),
  (1, 'What are these green steps for?', ['Playing', 'Parking cars', 'Growing food'], 2, 'Farmers used them.', 'Terraces made flat land for farming.'),
  (4, 'What were the roofs made of?', ['Grass', 'Glass', 'Metal'], 0, 'It is a plant, and it is gone now.', 'The roofs were made of grass.'),
 ]),
 'chichen': dict(photos=[
  ('chichen0', None, 'The great pyramid', 'The Maya people built this pyramid about 1,000 years ago. It is a temple for Kukulcan, a god shown as a snake with feathers.', 'Stepped stone pyramid with a small temple on top'),
  ('chichen1', None, 'A calendar in stone', 'The pyramid has four stairs. Count all the steps and add the top platform, and you get 365. That is the number of days in a year.', 'The pyramid seen from the air with forest all around'),
  ('chichen2', None, 'The ball court', 'Teams played a game here with a heavy rubber ball. It is the biggest ball court of its kind in the old cities of Mexico.', 'Long grass court between two high stone walls'),
  ('chichen3', None, 'Temple of the Warriors', 'Rows of stone columns stand in front of this temple. Many have pictures of warriors carved on them.', 'Wide stone temple with rows of columns in front'),
  ('chichen4', None, 'Watching the sky', 'This round building is called El Caracol, which means the snail. The Maya probably used it to watch the Sun, Venus and the stars.', 'Round stone tower on a high platform'),
 ], quiz=[
  (0, 'Who built this pyramid?', ['The Maya', 'The Egyptians', 'The Romans'], 0, 'They lived in Mexico and nearby countries.', 'The Maya people built it.'),
  (1, 'How many steps are there, with the top platform?', ['100', '365', '1,000'], 1, 'It is the number of days in a year.', 'There are 365, one for each day of the year.'),
  (4, 'What was El Caracol probably used for?', ['Selling food', 'Swimming', 'Watching the sky'], 2, 'Think about the Sun and the stars.', 'The Maya probably watched the sky from it.'),
 ]),
}

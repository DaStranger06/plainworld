// Daily front-page picks. One quote and one fact are chosen per day (UTC) by rotating through these lists.
// Rules: only quotes with a known, checkable source (no internet misattributions);
// facts must be well established and link to a source. Add new items at the end.

export interface Quote { text: string; who: string; where: string }
export interface Fact { text: string; why: string; source: { title: string; url: string } }

export const QUOTES: Quote[] = [
  { text: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.', who: 'Albert Einstein', where: 'LIFE magazine, 1955' },
  { text: 'The first principle is that you must not fool yourself, and you are the easiest person to fool.', who: 'Richard Feynman', where: 'Caltech commencement address, 1974' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act but a habit.', who: 'Will Durant', where: 'The Story of Philosophy, 1926, summing up Aristotle' },
  { text: 'Life can only be understood backwards; but it must be lived forwards.', who: 'Søren Kierkegaard', where: 'Journals, 1843' },
  { text: 'If I have seen further it is by standing on the shoulders of Giants.', who: 'Isaac Newton', where: 'Letter to Robert Hooke, 1675' },
  { text: 'The beginning is the most important part of the work.', who: 'Plato', where: 'The Republic, Book II' },
  { text: 'Not everything that is faced can be changed, but nothing can be changed until it is faced.', who: 'James Baldwin', where: 'The New York Times Book Review, 1962' },
  { text: 'The more that you read, the more things you will know. The more that you learn, the more places you’ll go.', who: 'Dr. Seuss', where: 'I Can Read With My Eyes Shut!, 1978' },
  { text: 'Simplicity is prerequisite for reliability.', who: 'Edsger W. Dijkstra', where: 'How do we tell truths that might hurt?, 1975' },
  { text: 'Programs must be written for people to read, and only incidentally for machines to execute.', who: 'Harold Abelson and Gerald Jay Sussman', where: 'Structure and Interpretation of Computer Programs, 1985' },
  { text: 'A journey of a thousand miles begins beneath one’s feet.', who: 'Laozi', where: 'Tao Te Ching, chapter 64' },
  { text: 'The best way to predict the future is to invent it.', who: 'Alan Kay', where: 'Xerox PARC meeting, 1971' },
  { text: 'Facts are stubborn things; and whatever may be our wishes, our inclinations, or the dictates of our passion, they cannot alter the state of facts and evidence.', who: 'John Adams', where: 'Defence in the Boston Massacre trial, 1770' },
  { text: 'The function of education is to teach one to think intensively and to think critically.', who: 'Martin Luther King Jr.', where: 'The Purpose of Education, 1947' },
  { text: 'Any sufficiently advanced technology is indistinguishable from magic.', who: 'Arthur C. Clarke', where: 'Profiles of the Future, 1973 edition' },
  { text: 'Do what you can, with what you have, where you are.', who: 'Squire Bill Widener, as quoted by Theodore Roosevelt', where: 'Theodore Roosevelt: An Autobiography, 1913' },
  { text: 'There is no royal road to geometry.', who: 'Euclid, as reported by Proclus', where: 'Commentary on Euclid, 5th century' },
  { text: 'Science is a way of thinking much more than it is a body of knowledge.', who: 'Carl Sagan', where: 'Why We Need To Understand Science, 1990' },
  { text: 'Look up at the stars and not down at your feet.', who: 'Stephen Hawking', where: 'London Paralympics opening ceremony, 2012' },
  { text: 'Education is the most powerful weapon which you can use to change the world.', who: 'Nelson Mandela', where: 'Speech in Johannesburg, 2003' },
  { text: 'I think, therefore I am.', who: 'René Descartes', where: 'Discourse on the Method, 1637' },
];

export const FACTS: Fact[] = [
  { text: 'An octopus has three hearts and blue blood.', why: 'Two hearts pump blood through the gills and one through the body. The blood is blue because it carries oxygen with copper, not iron.', source: { title: 'Octopus, Wikipedia', url: 'https://en.wikipedia.org/wiki/Octopus' } },
  { text: 'A day on Venus is longer than its year.', why: 'Venus takes about 243 Earth days to spin once, but only about 225 to go round the Sun. It also spins backwards, so the Sun rises in the west.', source: { title: 'Venus, Wikipedia', url: 'https://en.wikipedia.org/wiki/Venus' } },
  { text: 'Bananas are berries. Strawberries are not.', why: 'To a botanist, a berry grows from one flower with one ovary and has seeds inside. A strawberry’s “seeds” sit on the outside.', source: { title: 'Berry (botany), Wikipedia', url: 'https://en.wikipedia.org/wiki/Berry_(botany)' } },
  { text: 'Wombats make cube-shaped droppings.', why: 'The last part of a wombat’s gut stretches unevenly, which shapes the droppings into cubes. Wombats stack them to mark territory.', source: { title: 'Wombat, Wikipedia', url: 'https://en.wikipedia.org/wiki/Wombat' } },
  { text: 'Oxford University is older than the Aztec capital, Tenochtitlan.', why: 'Teaching at Oxford is recorded from 1096. Tenochtitlan was founded in 1325.', source: { title: 'University of Oxford, Wikipedia', url: 'https://en.wikipedia.org/wiki/University_of_Oxford' } },
  { text: 'Sharks are older than trees.', why: 'The first sharks appeared about 450 million years ago. The first trees grew about 385 million years ago.', source: { title: 'Shark, Wikipedia', url: 'https://en.wikipedia.org/wiki/Shark' } },
  { text: 'Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.', why: 'The Great Pyramid of Giza was finished around 2560 BC. Cleopatra died in 30 BC, about 2,000 years before Apollo 11 in 1969.', source: { title: 'Great Pyramid of Giza, Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza' } },
  { text: 'Sunlight is about 8 minutes and 20 seconds old when it reaches you.', why: 'The Sun is about 150 million km away, and light travels at about 300,000 km a second.', source: { title: 'Sunlight, Wikipedia', url: 'https://en.wikipedia.org/wiki/Sunlight' } },
  { text: 'Tiny animals called tardigrades have survived open space.', why: 'In 2007, tardigrades flown outside a spacecraft survived the vacuum, and some survived the radiation too.', source: { title: 'Tardigrade, Wikipedia', url: 'https://en.wikipedia.org/wiki/Tardigrade' } },
  { text: 'There are more possible chess games than atoms in the observable universe.', why: 'Claude Shannon estimated about 10^120 possible games. The observable universe has roughly 10^80 atoms.', source: { title: 'Shannon number, Wikipedia', url: 'https://en.wikipedia.org/wiki/Shannon_number' } },
  { text: 'The Eiffel Tower grows up to about 15 cm taller in summer.', why: 'Iron expands when it warms, so the tower’s height changes with the temperature.', source: { title: 'Eiffel Tower, Wikipedia', url: 'https://en.wikipedia.org/wiki/Eiffel_Tower' } },
  { text: 'You cannot see the Great Wall of China from the Moon with your eyes.', why: 'The wall is long but only a few metres wide, and it is close in colour to the land around it.', source: { title: 'Great Wall of China, Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Wall_of_China' } },
  { text: 'Saturn is less dense than water.', why: 'Saturn is mostly hydrogen and helium. In a big enough bath it would, in theory, float.', source: { title: 'Saturn, Wikipedia', url: 'https://en.wikipedia.org/wiki/Saturn' } },
  { text: 'Honeybees give directions by dancing.', why: 'In the “waggle dance”, the angle of the dance points to the food and the length of the waggle tells how far away it is.', source: { title: 'Waggle dance, Wikipedia', url: 'https://en.wikipedia.org/wiki/Waggle_dance' } },
  { text: 'A lightning bolt is about five times hotter than the surface of the Sun.', why: 'Lightning can heat the air to about 30,000 °C. The Sun’s surface is about 5,500 °C.', source: { title: 'Lightning, Wikipedia', url: 'https://en.wikipedia.org/wiki/Lightning' } },
  { text: 'Your body holds about as many bacteria as human cells.', why: 'A 2016 estimate put it at roughly 38 trillion bacteria and 30 trillion human cells, not the old claim of ten to one.', source: { title: 'Human microbiome, Wikipedia', url: 'https://en.wikipedia.org/wiki/Human_microbiome' } },
  { text: 'A teaspoon of neutron star would weigh billions of tonnes.', why: 'A neutron star packs more than the mass of the Sun into a ball about 20 km wide.', source: { title: 'Neutron star, Wikipedia', url: 'https://en.wikipedia.org/wiki/Neutron_star' } },
  { text: 'Some turtles can breathe through their bottoms.', why: 'Australia’s Fitzroy River turtle takes in oxygen from water through its cloaca, so it can stay under for a long time.', source: { title: 'Fitzroy River turtle, Wikipedia', url: 'https://en.wikipedia.org/wiki/Fitzroy_River_turtle' } },
  { text: 'Of nearly 14,000 insects killed by backyard bug zappers in one study, only 31 were biting flies.', why: 'Zappers lure insects with light, but mosquitoes find people mainly by the carbon dioxide we breathe out. A 1994 University of Delaware survey found almost half the victims were aquatic insects such as midges.', source: { title: 'University of Delaware, The Messenger (1996)', url: 'https://www1.udel.edu/PR/Messenger/96/3/6.html' } },
  { text: 'The real Velociraptor was about the size of a coyote, and it had feathers.', why: 'Films show it as a tall, scaly hunter. Fossils of its arm bones carry quill knobs, the bumps where big feathers were anchored, and it mostly hunted small prey.', source: { title: 'National Geographic (2026)', url: 'https://www.nationalgeographic.com/science/article/velociraptor-mongoliensis-four-species' } },
  { text: 'A brainless slime mould once rebuilt a copy of the Tokyo rail network.', why: 'In a 2010 study, researchers put oat flakes where cities around Tokyo sit. The yellow slime mould Physarum polycephalum grew tubes between them that were close to the real rail map in efficiency, reliability and cost.', source: { title: 'ScienceDaily / AAAS (2010)', url: 'https://www.sciencedaily.com/releases/2010/01/100121141051.htm' } },
  { text: 'Some blue sucker fish swimming in Montana today hatched in the late 1800s.', why: 'Counting growth rings in their tiny ear stones, checked against radiocarbon from 1950s nuclear tests, showed blue suckers in the upper Missouri River can live about 130 years. Earlier estimates said about 40.', source: { title: 'University of Minnesota Duluth (2026)', url: 'https://d.umn.edu/news/research-brief-fish-old-montana-blue-sucker-discovered-live-well-over-100-years' } },
  { text: 'After its 2010 election, Belgium went 541 days without a new government.', why: 'Belgians voted on 13 June 2010, and the parties could not agree a coalition until a cabinet under Elio Di Rupo was appointed on 5 December 2011. A caretaker government kept the country running in between.', source: { title: 'Guinness World Records', url: 'https://www.guinnessworldrecords.com/world-records/96893-longest-time-without-a-government-in-peacetime' } },
  { text: 'The UK and Iran are the only two countries where clerics automatically get a vote in the national parliament.', why: 'Twenty-six Church of England bishops and archbishops sit in the House of Lords by right of their office, according to Humanists UK as cited by CNN.', source: { title: 'CNN via KEYT (2026)', url: 'https://keyt.com/news/national-world/cnn-world/2026/12/17/britain-to-replace-house-of-lords-with-an-elected-senate-prime-minister-says/' } },
  { text: 'In 81 years, the UN has been left without a full secretary-general only once before: in 1961.', why: 'Dag Hammarskjöld died in a plane crash that year, and U Thant of Burma was made acting secretary-general before getting the full job. In December 2026 the Security Council failed to pick a successor to António Guterres in time, so a caretaker was planned.', source: { title: 'HNGN (2026)', url: 'https://www.hngn.com/articles/274175/20261219/un-moves-name-caretaker-chief-guterres-succession-stalls.htm' } },
  { text: 'Every US official ever removed from office by impeachment has been a judge.', why: 'The House has impeached 21 officials, including three presidents, but the Senate has convicted only eight, and all eight were federal judges.', source: { title: 'How federal impeachment works, USA.gov', url: 'https://www.usa.gov/impeachment' } },
  { text: 'Army ants stop to lick their wounded nestmates clean in the middle of a raid.', why: 'About one in nine raiding Eciton burchellii workers gets an open wound. A 2026 study in Costa Rica found the smallest workers, a fifth of the raiders, do about 80% of the nursing.', source: { title: 'Popular Science (2026)', url: 'https://popsci.com/environment/army-ants-perform-first-aid' } },
  { text: 'The first artificial snow crystal was grown on a single rabbit hair.', why: 'Physicist Ukichiro Nakaya made it at Hokkaido University on 12 March 1936, then charted how temperature and moisture give snow crystals their shapes.', source: { title: 'Ukichiro Nakaya, Wikipedia', url: 'https://en.wikipedia.org/wiki/Ukichiro_Nakaya' } },
];

/** Whole days since 1 Jan 1970 (UTC). The site rebuilds every hour, so this flips at midnight UTC. */
export function dayNumber(d = new Date()): number {
  return Math.floor(d.getTime() / 86_400_000);
}

export function pick<T>(list: T[], offset = 0, d = new Date()): T {
  return list[(dayNumber(d) + offset) % list.length];
}

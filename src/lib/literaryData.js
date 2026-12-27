export const VERIFIED_AUTHORS = [
  {
    id: "george-orwell",
    name: "George Orwell",
    years: "1903–1950",
    nationality: "British",
    movement: "Political Realism & Dystopian Fiction",
    portrait:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop",
    biography:
      "Born Eric Arthur Blair, George Orwell was an English novelist, essayist, and critic renowned for lucid prose, social criticism, and opposition to totalitarianism.",
    notableWorks: ["Nineteen Eighty-Four (1949)", "Animal Farm (1945)", "Homage to Catalonia (1938)"],
  },
  {
    id: "frank-herbert",
    name: "Frank Herbert",
    years: "1920–1986",
    nationality: "American",
    movement: "Ecological & Philosophical Science Fiction",
    portrait:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?q=80&w=600&auto=format&fit=crop",
    biography:
      "Frank Herbert was an American science-fiction author best known for the 1965 novel Dune, exploring ecology, religion, politics, and human survival.",
    notableWorks: ["Dune (1965)", "Dune Messiah (1969)", "Children of Dune (1976)"],
  },
  {
    id: "jrr-tolkien",
    name: "J.R.R. Tolkien",
    years: "1892–1973",
    nationality: "British",
    movement: "Modern High Fantasy & Philology",
    portrait:
      "https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=600&auto=format&fit=crop",
    biography:
      "John Ronald Reuel Tolkien was an English writer and Oxford philologist whose Middle-earth legendarium shaped modern fantasy literature.",
    notableWorks: ["The Hobbit (1937)", "The Fellowship of the Ring (1954)", "The Silmarillion (1977)"],
  },
  {
    id: "nk-jemisin",
    name: "N.K. Jemisin",
    years: "b. 1972",
    nationality: "American",
    movement: "Contemporary Speculative Fiction",
    portrait:
      "https://images.unsplash.com/photo-1626080308314-d8a43615fbb1?q=80&w=600&auto=format&fit=crop",
    biography:
      "Nora K. Jemisin is an American speculative fiction writer who became the first author to win three consecutive Hugo Awards for Best Novel with The Broken Earth trilogy.",
    notableWorks: ["The Fifth Season (2015)", "The Obelisk Gate (2016)", "The Stone Sky (2017)"],
  },
];

export const LITERARY_MOVEMENTS = [
  {
    id: "renaissance",
    name: "Renaissance Literature",
    period: "14th–17th Century",
    introduction:
      "A cultural rebirth across Europe that revived classical Greek and Roman humanism, vernacular poetry, and theatrical drama.",
    context:
      "Supported by the invention of the movable-type printing press, literacy expanded alongside humanist inquiry into individual agency and civic life.",
    authors: ["William Shakespeare", "Michel de Montaigne", "Miguel de Cervantes"],
    representativeBooks: ["Don Quixote", "Essays", "Hamlet"],
  },
  {
    id: "romanticism",
    name: "Romanticism",
    period: "Late 18th–Mid 19th Century",
    introduction:
      "An artistic and literary movement emphasizing emotion, individualism, the sublime in nature, and rebellion against rigid Enlightenment rationalism.",
    context:
      "Emerging amid the Industrial Revolution and political upheavals in Europe, Romantic writers championed imagination and personal experience.",
    authors: ["Mary Shelley", "William Wordsworth", "Jane Austen"],
    representativeBooks: ["Frankenstein", "Lyrical Ballads", "Pride and Prejudice"],
  },
  {
    id: "realism",
    name: "Realism",
    period: "Mid–Late 19th Century",
    introduction:
      "A movement committed to faithful, unidealized depictions of everyday life, social class, and psychological motivation.",
    context:
      "Developing alongside journalism and social reform, Realist fiction examined ordinary citizens navigating economic and moral pressures.",
    authors: ["Gustave Flaubert", "Leo Tolstoy", "George Eliot"],
    representativeBooks: ["Madame Bovary", "Anna Karenina", "Middlemarch"],
  },
  {
    id: "modernism",
    name: "Modernism",
    period: "Early–Mid 20th Century",
    introduction:
      "A radical break with traditional narrative linearity, embracing stream of consciousness, fragmented perspectives, and interiority.",
    context:
      "Shaped by rapid urbanization, World War I, and new psychological theories, Modernists sought new forms to express modern consciousness.",
    authors: ["Virginia Woolf", "James Joyce", "T.S. Eliot"],
    representativeBooks: ["Mrs Dalloway", "Ulysses", "The Waste Land"],
  },
  {
    id: "existentialism",
    name: "Existentialism",
    period: "Mid 20th Century",
    introduction:
      "Philosophical and literary writing exploring freedom, absurdity, authenticity, and the search for meaning in an indifferent universe.",
    context:
      "Forged in interwar and postwar Europe, existentialist novels and essays confronted moral responsibility under extreme historical pressure.",
    authors: ["Albert Camus", "Jean-Paul Sartre", "Simone de Beauvoir"],
    representativeBooks: ["The Stranger", "Nausea", "The Ethics of Ambiguity"],
  },
  {
    id: "postmodernism",
    name: "Postmodernism",
    period: "Mid–Late 20th Century",
    introduction:
      "Literature characterized by metafiction, unreliable narration, intertextuality, irony, and playful questioning of grand narratives.",
    context:
      "Rising in the postwar media age, postmodern authors blended high and popular forms to examine language, history, and perception.",
    authors: ["Italo Calvino", "Jorge Luis Borges", "Thomas Pynchon"],
    representativeBooks: ["If on a winter's night a traveler", "Ficciones", "The Crying of Lot 49"],
  },
];

export const LITERARY_AWARDS = [
  {
    id: "nobel",
    name: "Nobel Prize in Literature",
    established: "1901",
    scope: "International — Lifetime body of literary work",
    description:
      "Awarded annually by the Swedish Academy to an author who has produced the most outstanding work in an ideal direction.",
    notableWinners: ["Toni Morrison (1993)", "Gabriel García Márquez (1982)", "Kazuo Ishiguro (2017)"],
  },
  {
    id: "booker",
    name: "The Booker Prize",
    established: "1969",
    scope: "English-language fiction published in the UK & Ireland",
    description:
      "One of the most influential literary prizes in English-language publishing, recognizing the best sustained work of fiction each year.",
    notableWinners: ["Hilary Mantel (Wolf Hall, 2009)", "Margaret Atwood (The Testaments, 2019)", "Bernardine Evaristo (Girl, Woman, Other, 2019)"],
  },
  {
    id: "pulitzer",
    name: "Pulitzer Prize for Fiction",
    established: "1918 (as Novel prize)",
    scope: "Distinguished fiction by an American author",
    description:
      "Recognizes distinguished fiction by an American author, preferably dealing with American life.",
    notableWinners: ["Harper Lee (To Kill a Mockingbird, 1961)", "Cormac McCarthy (The Road, 2007)", "Colson Whitehead (The Underground Railroad, 2017)"],
  },
  {
    id: "hugo",
    name: "Hugo Award for Best Novel",
    established: "1953",
    scope: "International — Science Fiction & Fantasy",
    description:
      "Presented annually by the World Science Fiction Society for the best science fiction or fantasy works of the previous year.",
    notableWinners: ["Frank Herbert (Dune, 1966)", "Ursula K. Le Guin (The Left Hand of Darkness, 1970)", "N.K. Jemisin (The Fifth Season, 2016)"],
  },
];

export const LITERARY_TIMELINE = [
  {
    period: "1605",
    title: "Don Quixote & the Modern Novel",
    summary: "Miguel de Cervantes publishes Part I of Don Quixote, widely regarded as the foundational modern European novel.",
  },
  {
    period: "1818",
    title: "Frankenstein & Gothic Romanticism",
    summary: "Mary Shelley publishes Frankenstein, bridging Romanticism and early science fiction.",
  },
  {
    period: "1922",
    title: "High Modernism",
    summary: "James Joyce's Ulysses and T.S. Eliot's The Waste Land redefine twentieth-century literary form.",
  },
  {
    period: "1949",
    title: "Nineteen Eighty-Four",
    summary: "George Orwell publishes Nineteen Eighty-Four, cementing the vocabulary of modern political dystopia.",
  },
  {
    period: "1965",
    title: "Dune & Ecological Speculative Fiction",
    summary: "Frank Herbert's Dune wins the inaugural Nebula Award and shares the 1966 Hugo Award.",
  },
  {
    period: "2015–2017",
    title: "The Broken Earth Trilogy",
    summary: "N.K. Jemisin wins three consecutive Hugo Awards for Best Novel, a historic milestone in speculative literature.",
  },
];

export const VERIFIED_QUOTES = [
  {
    id: "q1",
    quote: "A room without books is like a body without a soul.",
    author: "Marcus Tullius Cicero",
    source: "Attributed classical maxim",
  },
  {
    id: "q2",
    quote: "I must not fear. Fear is the mind-killer.",
    author: "Frank Herbert",
    source: "Dune (1965)",
  },
  {
    id: "q3",
    quote: "Not all those who wander are lost.",
    author: "J.R.R. Tolkien",
    source: "The Fellowship of the Ring (1954)",
  },
  {
    id: "q4",
    quote: "Perhaps one did not want to be loved so much as to be understood.",
    author: "George Orwell",
    source: "Nineteen Eighty-Four (1949)",
  },
];

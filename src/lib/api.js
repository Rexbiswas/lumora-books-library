export async function fetchBooks(query = "subject:fiction", maxResults = 10) {
  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=${maxResults}`);
    
    if (!res.ok) {
      console.warn(`Google Books API error: ${res.status}. Falling back to mock data.`);
      return getMockBooks(query);
    }
    
    const data = await res.json();
    
    if (!data.items) {
      return getMockBooks(query);
    }

    // Map Google Books API data to our unified format
    return data.items.map((item) => {
      const volumeInfo = item.volumeInfo;
      return {
        id: item.id,
        title: volumeInfo.title || "Unknown Title",
        author: volumeInfo.authors ? volumeInfo.authors[0] : "Unknown Author",
        description: volumeInfo.description || "No description available.",
        coverImage: volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:") || "/placeholder-book.jpg",
        genre: volumeInfo.categories ? volumeInfo.categories[0] : "General",
        rating: volumeInfo.averageRating || 4.5,
      };
    });
  } catch (error) {
    console.warn("Error fetching books from Google Books API, falling back to mock data:", error);
    return getMockBooks(query);
  }
}

export async function fetchBookById(id) {
  try {
    // If it's a mock ID (like f1, 2, etc), fallback immediately
    if (id.length < 5) {
      return getMockBookById(id);
    }
    
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes/${id}`);
    
    if (!res.ok) {
      console.warn(`Google Books API error: ${res.status}. Falling back to mock data.`);
      return getMockBookById(id);
    }
    
    const item = await res.json();
    const volumeInfo = item.volumeInfo;
    
    return {
      id: item.id,
      title: volumeInfo.title || "Unknown Title",
      author: volumeInfo.authors ? volumeInfo.authors[0] : "Unknown Author",
      description: volumeInfo.description || "No description available.",
      coverImage: volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:")?.replace("&edge=curl", "") || "/placeholder-book.jpg",
      genre: volumeInfo.categories ? volumeInfo.categories[0] : "General",
      rating: volumeInfo.averageRating || 4.5,
      pageCount: volumeInfo.pageCount || 300,
      publishedDate: volumeInfo.publishedDate || "Unknown",
    };
  } catch (error) {
    console.warn("Error fetching book from Google Books API, falling back to mock data:", error);
    return getMockBookById(id);
  }
}

function getMockBookById(id) {
  const allMocks = [...getMockBooks("fantasy"), ...getMockBooks("fiction")];
  const found = allMocks.find(b => b.id === id);
  
  if (found) {
    return { ...found, pageCount: 350, publishedDate: "2023" };
  }
  
  return {
    id: id,
    title: "The Cinematic Book",
    author: "Lumora Author",
    genre: "Fiction",
    rating: 4.8,
    pageCount: 320,
    publishedDate: "2024",
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop",
    description: "An incredibly immersive journey into the world of stories."
  };
}

function getMockBooks(query) {
  const isFantasy = query.includes("fantasy");
  
  if (isFantasy) {
    return [
      { id: "f1", title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy", rating: 4.8, coverImage: "https://images.unsplash.com/photo-1629196914283-cf2d5f3d4564?q=80&w=600&auto=format&fit=crop", description: "Told in Kvothe's own voice..." },
      { id: "f2", title: "Mistborn", author: "Brandon Sanderson", genre: "Fantasy", rating: 4.7, coverImage: "https://images.unsplash.com/photo-1614544048536-0d28caf77f41?q=80&w=600&auto=format&fit=crop", description: "A thousand years ago, the ash fell..." },
      { id: "f3", title: "The Way of Kings", author: "Brandon Sanderson", genre: "Fantasy", rating: 4.9, coverImage: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop", description: "Roshar is a world of stone and storms..." },
      { id: "f4", title: "A Game of Thrones", author: "George R.R. Martin", genre: "Fantasy", rating: 4.6, coverImage: "https://images.unsplash.com/photo-1599839619722-39751411ea63?q=80&w=600&auto=format&fit=crop", description: "Winter is coming..." },
      { id: "f5", title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", rating: 4.8, coverImage: "https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=600&auto=format&fit=crop", description: "A great modern classic..." },
      { id: "f6", title: "The Lies of Locke Lamora", author: "Scott Lynch", genre: "Fantasy", rating: 4.5, coverImage: "https://images.unsplash.com/photo-1585822765363-dcb5b5c9d64a?q=80&w=600&auto=format&fit=crop", description: "An orphan's life is harsh..." },
      { id: "f7", title: "The Fifth Season", author: "N.K. Jemisin", genre: "Fantasy", rating: 4.7, coverImage: "https://images.unsplash.com/photo-1626080308314-d8a43615fbb1?q=80&w=600&auto=format&fit=crop", description: "This is the way the world ends..." },
      { id: "f8", title: "The Blade Itself", author: "Joe Abercrombie", genre: "Fantasy", rating: 4.4, coverImage: "https://images.unsplash.com/photo-1598153346810-860daa814c4b?q=80&w=600&auto=format&fit=crop", description: "Logen Ninefingers..." },
    ];
  }

  return [
    { id: "1", title: "The Silent Patient", author: "Alex Michaelides", genre: "Thriller", rating: 4.5, coverImage: "https://images.unsplash.com/photo-1587876931567-564ce588bfbd?q=80&w=600&auto=format&fit=crop", description: "A shocking psychological thriller..." },
    { id: "2", title: "Atomic Habits", author: "James Clear", genre: "Self-Help", rating: 4.8, coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=600&auto=format&fit=crop", description: "No matter your goals..." },
    { id: "3", title: "Project Hail Mary", author: "Andy Weir", genre: "Sci-Fi", rating: 4.9, coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop", description: "A lone astronaut must save the earth..." },
    { id: "4", title: "The Midnight Library", author: "Matt Haig", genre: "Fiction", rating: 4.6, coverImage: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=80&w=600&auto=format&fit=crop", description: "Between life and death there is a library." },
    { id: "5", title: "Dune", author: "Frank Herbert", genre: "Sci-Fi", rating: 4.7, coverImage: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?q=80&w=600&auto=format&fit=crop", description: "A stunning blend of adventure and mysticism..." },
    { id: "6", title: "1984", author: "George Orwell", genre: "Classics", rating: 4.8, coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop", description: "Among the seminal texts of the 20th century." },
    { id: "7", title: "Sapiens", author: "Yuval Noah Harari", genre: "History", rating: 4.6, coverImage: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=600&auto=format&fit=crop", description: "A brief history of humankind." },
    { id: "8", title: "Ikigai", author: "Héctor García", genre: "Philosophy", rating: 4.5, coverImage: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=600&auto=format&fit=crop", description: "The Japanese secret to a long and happy life." },
  ];
}

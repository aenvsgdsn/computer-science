import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileText, Globe, ExternalLink } from "lucide-react";

const books = [
  {
    title: "Computer Networking: Principles, Protocols and Practice",
    author: "Olivier Bonaventure",
    category: "Networking",
    description: "A comprehensive guide to computer networking fundamentals, protocols, and practical applications.",
    link: "https://www.computer-networking.info/",
    level: "intermediate",
  },
  {
    title: "Programming Languages: Application and Interpretation",
    author: "Shriram Krishnamurthi",
    category: "Programming Languages",
    description: "An exploration of programming language concepts through implementation.",
    link: "https://www.plai.org/",
    level: "advanced",
  },
  {
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson, Rivest, Stein",
    category: "Algorithms",
    description: "The definitive guide to algorithms, covering a broad range of algorithms in depth.",
    link: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
    level: "intermediate",
  },
  {
    title: "Structure and Interpretation of Computer Programs",
    author: "Abelson & Sussman",
    category: "Computer Science",
    description: "A classic text that teaches fundamental principles of computer programming.",
    link: "https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/6515/sicp.zip/index.html",
    level: "beginner",
  },
  {
    title: "The Art of Computer Programming",
    author: "Donald Knuth",
    category: "Computer Science",
    description: "The bible of fundamental algorithms and programming techniques.",
    link: "https://www-cs-faculty.stanford.edu/~knuth/taocp.html",
    level: "advanced",
  },
];

const articles = [
  {
    title: "IEEE Xplore Digital Library",
    description: "Access to millions of documents in electrical engineering, computer science, and electronics.",
    link: "https://ieeexplore.ieee.org/",
    type: "Journal Database",
  },
  {
    title: "ACM Digital Library",
    description: "The world's largest computing literature collection including journals, proceedings, and magazines.",
    link: "https://dl.acm.org/",
    type: "Journal Database",
  },
  {
    title: "arXiv Computer Science",
    description: "Open access to e-prints in Computer Science and related disciplines.",
    link: "https://arxiv.org/list/cs/recent",
    type: "Preprint Server",
  },
  {
    title: "Google Scholar",
    description: "Freely accessible web search engine for scholarly literature.",
    link: "https://scholar.google.com/",
    type: "Search Engine",
  },
];

const glossaries = [
  {
    title: "TechTerms",
    description: "Computer and technology terms explained in plain English.",
    link: "https://techterms.com/",
    terms: "1000+",
  },
  {
    title: "Computer Hope Dictionary",
    description: "Comprehensive dictionary of computer terms and definitions.",
    link: "https://www.computerhope.com/jargon.htm",
    terms: "15000+",
  },
  {
    title: "Webopedia",
    description: "Online tech dictionary for IT professionals and educators.",
    link: "https://www.webopedia.com/",
    terms: "5000+",
  },
  {
    title: "FOLDOC",
    description: "Free Online Dictionary of Computing - academic resource.",
    link: "https://foldoc.org/",
    terms: "15000+",
  },
];

const getLevelColor = (level: string) => {
  switch (level) {
    case "beginner":
      return "bg-success/10 text-success border-success/20";
    case "intermediate":
      return "bg-warning/10 text-warning border-warning/20";
    case "advanced":
      return "bg-destructive/10 text-destructive border-destructive/20";
    default:
      return "bg-muted";
  }
};

export const Library = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">CS Library</h2>
        <p className="text-muted-foreground">
          Access books, articles, and glossaries to enhance your learning
        </p>
      </div>

      <Tabs defaultValue="books" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="books" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Books
          </TabsTrigger>
          <TabsTrigger value="articles" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Articles & Journals
          </TabsTrigger>
          <TabsTrigger value="glossaries" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Online Glossaries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="books" className="mt-6">
          <div className="grid gap-4">
            {books.map((book, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{book.title}</CardTitle>
                      <CardDescription className="mt-1">
                        by {book.author}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline">{book.category}</Badge>
                      <Badge className={getLevelColor(book.level)}>
                        {book.level}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {book.description}
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <a href={book.link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Access Resource
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="articles" className="mt-6">
          <div className="grid md:grid-cols-2 gap-4">
            {articles.map((article, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{article.title}</CardTitle>
                    <Badge variant="secondary">{article.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {article.description}
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <a href={article.link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit Library
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="glossaries" className="mt-6">
          <div className="grid md:grid-cols-2 gap-4">
            {glossaries.map((glossary, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{glossary.title}</CardTitle>
                    <Badge variant="outline">{glossary.terms} terms</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {glossary.description}
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <a href={glossary.link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Browse Glossary
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

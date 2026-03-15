import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { VocabularyCategory } from "@/data/cs-jargon-content";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, BookOpen } from "lucide-react";

interface VocabularyModuleProps {
  categories: VocabularyCategory[];
  levelName: string;
}

export const VocabularyModule = ({ categories, levelName }: VocabularyModuleProps) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter terms based on search
  const filteredCategories = categories.map(category => ({
    ...category,
    terms: category.terms.filter(
      term =>
        term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
        term.definition.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.terms.length > 0);

  const totalTerms = categories.reduce((acc, cat) => acc + cat.terms.length, 0);
  const filteredTerms = filteredCategories.reduce((acc, cat) => acc + cat.terms.length, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">
              {levelName} Vocabulary
            </CardTitle>
            <Badge variant="secondary">{totalTerms} terms</Badge>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search terms or definitions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {searchTerm && (
          <p className="text-sm text-muted-foreground mt-2">
            Showing {filteredTerms} of {totalTerms} terms
          </p>
        )}
      </CardHeader>

      <CardContent>
        {filteredCategories.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No terms match your search.</p>
          </div>
        ) : (
          <Accordion type="multiple" className="w-full" defaultValue={[filteredCategories[0]?.name]}>
            {filteredCategories.map((category) => (
              <AccordionItem key={category.name} value={category.name}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                    <Badge variant="outline" className="ml-2">
                      {category.terms.length}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-2 pl-10">
                    {category.terms.map((term, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                          <span className="font-semibold text-primary min-w-[180px]">
                            {term.term}
                          </span>
                          <span className="text-muted-foreground text-sm">
                            {term.definition}
                          </span>
                        </div>
                        {term.example && (
                          <p className="text-xs text-muted-foreground/70 mt-1 italic pl-0 sm:pl-[196px]">
                            Example: "{term.example}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
};
